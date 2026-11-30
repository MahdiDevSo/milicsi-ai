"use client";

import { useRef, useState } from "react";

import {
  deleteEditorImage,
  ImageDeleteConflictError,
  ImageRequestError,
  requestImageEdit,
  uploadEditorImage,
} from "../services/image-editor.client";

import type {
  EditItem,
  ImageEditorProps,
  ImageItem,
  ImageOperation,
} from "../types/image-editor.types";

/**
 * Central Image Editor workflow.
 *
 * React state is local; persistent authorization and
 * data ownership are enforced by protected backend APIs.
 */
export function useImageEditor({
  initialImages,
  initialEdits,
}: ImageEditorProps) {
  const [images, setImages] = useState<ImageItem[]>(initialImages);
  const [history, setHistory] = useState<EditItem[]>(initialEdits);

  const [sourceId, setSourceId] = useState<string | null>(
    initialImages[0]?.id ?? null,
  );

  const [outputId, setOutputId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [operation, setOperation] = useState<ImageOperation>({
    stage: "idle",
  });

  // Synchronous guard against rapid duplicate submissions.
  const requestInProgress = useRef(false);

  const isBusy = isUploading || isEditing || isDeleting;

  const source = images.find((image) => image.id === sourceId) ?? null;

  const instruction = prompt.trim();

  const canEdit =
    !isBusy &&
    source !== null &&
    instruction.length >= 5 &&
    instruction.length <= 2000;

  /**
   * Upload a new image with measured transfer progress.
   *
   * 100% transferred does not mean server-side storage
   * or database persistence has completed.
   */
  async function uploadImage(file: File): Promise<void> {
    if (requestInProgress.current || isBusy) return;

    requestInProgress.current = true;
    setIsUploading(true);
    setError("");
    setOperation({ stage: "uploading", percentage: 0 });

    try {
      const image = await uploadEditorImage(file, (percentage) => {
        if (percentage === 100) {
          setOperation({ stage: "registering" });
        } else {
          setOperation({
            stage: "uploading",
            percentage,
          });
        }
      });

      setImages((previous) => [image, ...previous]);
      setSourceId(image.id);
      setOutputId(null);

      setOperation({
        stage: "completed",
        message: "Image uploaded successfully.",
      });
    } catch (cause) {
      const message =
        cause instanceof ImageRequestError
          ? cause.message
          : "Unable to upload image.";

      setError(message);

      setOperation({
        stage: "failed",
        message,
        retryable: false,
      });
    } finally {
      requestInProgress.current = false;
      setIsUploading(false);
    }
  }

  /**
   * Select an image without changing files in storage.
   */
  function selectImage(imageId: string): void {
    if (requestInProgress.current || isBusy) return;

    const selected = images.find((image) => image.id === imageId);

    if (!selected) return;

    setSourceId(selected.id);
    setOutputId(null);
    setError("");
    setOperation({ stage: "idle" });
  }

  /**
   * Perform one AI editing request.
   *
   * The existing API returns only a final response
   * for newly created editing operations.
   */
  async function generateEdit(): Promise<void> {
    const editingSourceId = source?.id;
    const editingPrompt = prompt.trim();

    if (
      requestInProgress.current ||
      isBusy ||
      !editingSourceId ||
      editingPrompt.length < 5 ||
      editingPrompt.length > 2000
    ) {
      return;
    }

    requestInProgress.current = true;
    setIsEditing(true);
    setError("");
    setOutputId(null);
    setOperation({ stage: "editing" });

    try {
      const requestKey = crypto.randomUUID();

      const result = await requestImageEdit({
        sourceImageId: editingSourceId,
        prompt: editingPrompt,
        requestKey,
      });

      if (result.status !== "COMPLETED") {
        if (result.status === "FAILED") {
          setOperation({
            stage: "failed",
            message: "Edit failed. Review history before retrying.",
            retryable: false,
          });
        } else {
          setOperation({
            stage: "editing",
          });
        }

        return;
      }

      // Verify that the response belongs to the requested source.
      if (result.sourceImageId !== editingSourceId) {
        throw new ImageRequestError("Editing response source mismatch.");
      }

      const newImage: ImageItem = {
        id: result.image.id,
        prompt: editingPrompt,
        url: result.image.url,
      };

      const newEdit: EditItem = {
        id: result.editId,
        sourceImageId: editingSourceId,
        outputImageId: newImage.id,
        prompt: editingPrompt,
        status: "COMPLETED",
      };

      // Preserve previous images and editing history.
      setImages((previous) => [newImage, ...previous]);
      setHistory((previous) => [newEdit, ...previous]);
      setOutputId(newImage.id);

      setOperation({
        stage: "completed",
        message: "Edited image saved successfully.",
      });
    } catch (cause) {
      const message =
        cause instanceof ImageRequestError
          ? cause.message
          : "Unable to confirm the image edit. Check history before trying again.";

      setError(message);

      setOperation({
        stage: "failed",
        message,
        retryable: false,
      });
    } finally {
      requestInProgress.current = false;
      setIsEditing(false);
    }
  }

  /**
   * Reuse an output as the source for a new edit.
   */
  function handleReEdit(imageId: string): void {
    selectImage(imageId);
  }

  /**
   * Reopen a pair that exists in the loaded gallery.
   */
  function viewComparison(
    historySourceId: string,
    historyOutputId: string,
  ): void {
    if (requestInProgress.current || isBusy) return;

    const sourceExists = images.some((image) => image.id === historySourceId);

    const outputExists = images.some((image) => image.id === historyOutputId);

    if (!sourceExists || !outputExists) return;

    setSourceId(historySourceId);
    setOutputId(historyOutputId);
    setError("");
    setOperation({ stage: "idle" });
  }

  /**
   * Display a local file-selection error.
   */
  function showError(message: string): void {
    setError(message);

    setOperation({
      stage: "failed",
      message,
      retryable: false,
    });
  }

  /**
   * Clear only the editor UI.
   * Saved images and history remain untouched.
   */
  function clearEditor(): void {
    if (requestInProgress.current || isBusy) return;

    setSourceId(null);
    setOutputId(null);
    setPrompt("");
    setError("");
    setOperation({ stage: "idle" });
  }

  /**
   * Open deletion confirmation without calling the API.
   */
  function requestDelete(imageId: string): void {
    if (requestInProgress.current || isBusy) return;

    if (!images.some((image) => image.id === imageId)) {
      return;
    }

    setPendingDeleteId(imageId);
  }

  /**
   * Close deletion confirmation without deleting anything.
   */
  function cancelDelete(): void {
    if (!isDeleting) {
      setPendingDeleteId(null);
    }
  }

  /**
   * Delete only after server approval.
   *
   * This preserves unrelated images and editing history.
   */
  async function confirmDelete(): Promise<void> {
    const imageId = pendingDeleteId;

    if (!imageId || requestInProgress.current || isBusy) {
      return;
    }

    requestInProgress.current = true;
    setIsDeleting(true);
    setError("");
    setOperation({ stage: "idle" });

    try {
      const result = await deleteEditorImage(imageId);

      // Remove only the confirmed image from the gallery.
      setImages((previous) => previous.filter((image) => image.id !== imageId));

      // Clear references to the deleted image.
      if (sourceId === imageId) {
        setSourceId(null);
        setOutputId(null);
      } else if (outputId === imageId) {
        setOutputId(null);
      }

      setPendingDeleteId(null);

      setOperation({
        stage: "completed",
        message:
          result.status === "PENDING_CLEANUP"
            ? "Image removed. Storage cleanup is pending."
            : "Image deleted successfully.",
      });
    } catch (cause) {
      const message =
        cause instanceof ImageDeleteConflictError
          ? "This image is used by another edit. Delete dependent versions first."
          : "Unable to delete image. Please try again.";

      setError(message);

      setOperation({
        stage: "failed",
        message,
        retryable: false,
      });
    } finally {
      requestInProgress.current = false;
      setIsDeleting(false);
    }
  }

  // Expose only the state and actions needed by the UI.
  return {
    images,
    history,
    sourceId,
    outputId,
    source,
    prompt,
    error,
    operation,
    isUploading,
    isEditing,
    isDeleting,
    isBusy,
    canEdit,
    pendingDeleteId,

    setPrompt,
    uploadImage,
    selectImage,
    generateEdit,
    handleReEdit,
    viewComparison,
    showError,
    clearEditor,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}
