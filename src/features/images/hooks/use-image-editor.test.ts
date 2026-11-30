import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  requestImageEdit,
  uploadEditorImage,
  deleteEditorImage,
} from "../services/image-editor.client";

import { useImageEditor } from "./use-image-editor";

// Do not send real network requests in unit tests.
vi.mock("../services/image-editor.client", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../services/image-editor.client")>();

  return {
    ...actual,
    requestImageEdit: vi.fn(),
    uploadEditorImage: vi.fn(),
    deleteEditorImage: vi.fn(),
  };
});

const originalImage = {
  id: "11111111-1111-4111-8111-111111111111",
  prompt: "Original image",
  url: "/api/images/11111111-1111-4111-8111-111111111111",
};

const editedImageId = "22222222-2222-4222-8222-222222222222";
const editId = "33333333-3333-4333-8333-333333333333";

describe("useImageEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("selects the first available source image", () => {
    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    expect(result.current.sourceId).toBe(originalImage.id);
    expect(result.current.outputId).toBeNull();
    expect(result.current.isBusy).toBe(false);
  });

  it("prevents editing without valid instructions", () => {
    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    expect(result.current.canEdit).toBe(false);

    act(() => {
      result.current.setPrompt("Change the background");
    });

    expect(result.current.canEdit).toBe(true);
  });

  it("uploads a source without removing old images", async () => {
    const newImage = {
      id: "44444444-4444-4444-8444-444444444444",
      prompt: "Uploaded image",
      url: "/api/images/44444444-4444-4444-8444-444444444444",
    };

    vi.mocked(uploadEditorImage).mockResolvedValue(newImage);

    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    const file = new File(["test"], "image.png", {
      type: "image/png",
    });

    await act(async () => {
      await result.current.uploadImage(file);
    });

    expect(result.current.images).toHaveLength(2);
    expect(result.current.sourceId).toBe(newImage.id);

    expect(
      result.current.images.some((image) => image.id === originalImage.id),
    ).toBe(true);
  });

  it("creates a new edited version without overwriting", async () => {
    vi.mocked(requestImageEdit).mockResolvedValue({
      editId,
      sourceImageId: originalImage.id,
      image: {
        id: editedImageId,
        url: `/api/images/${editedImageId}`,
      },
      status: "COMPLETED",
    });

    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    act(() => {
      result.current.setPrompt("Change the background");
    });

    await act(async () => {
      await result.current.generateEdit();
    });

    expect(requestImageEdit).toHaveBeenCalledWith({
      sourceImageId: originalImage.id,
      prompt: "Change the background",
      requestKey: expect.any(String),
    });

    expect(result.current.images).toHaveLength(2);
    expect(result.current.history).toHaveLength(1);
    expect(result.current.outputId).toBe(editedImageId);

    expect(result.current.history[0]).toMatchObject({
      sourceImageId: originalImage.id,
      outputImageId: editedImageId,
      status: "COMPLETED",
    });

    // The original remains in the gallery.
    expect(
      result.current.images.some((image) => image.id === originalImage.id),
    ).toBe(true);
  });

  it("re-edits an output by selecting it as a source", () => {
    const editedImage = {
      id: editedImageId,
      prompt: "First edit",
      url: `/api/images/${editedImageId}`,
    };

    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage, editedImage],
        initialEdits: [],
      }),
    );

    act(() => {
      result.current.handleReEdit(editedImageId);
    });

    expect(result.current.sourceId).toBe(editedImageId);
    expect(result.current.outputId).toBeNull();
    expect(result.current.images).toHaveLength(2);
  });

  it("handles editing failures safely", async () => {
    vi.mocked(requestImageEdit).mockRejectedValue(
      new Error("Provider unavailable"),
    );

    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    act(() => {
      result.current.setPrompt("Replace the background");
    });

    await act(async () => {
      await result.current.generateEdit();
    });

    await waitFor(() => {
      expect(result.current.isEditing).toBe(false);
    });

    expect(result.current.error).toBe(
      "Unable to confirm the image edit. Check history before trying again.",
    );

    expect(result.current.images).toHaveLength(1);
    expect(result.current.history).toHaveLength(0);
  });

  it("blocks duplicate requests while one edit is running", async () => {
    let resolveEdit!: (
      value: Awaited<ReturnType<typeof requestImageEdit>>,
    ) => void;

    vi.mocked(requestImageEdit).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveEdit = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    act(() => {
      result.current.setPrompt("Change studio lighting");
    });

    let firstRequest!: Promise<void>;

    act(() => {
      firstRequest = result.current.generateEdit();
      void result.current.generateEdit();
    });

    expect(requestImageEdit).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveEdit({
        editId,
        sourceImageId: originalImage.id,
        image: {
          id: editedImageId,
          url: `/api/images/${editedImageId}`,
        },
        status: "COMPLETED",
      });

      await firstRequest;
    });

    expect(result.current.isBusy).toBe(false);
  });

  // Verify that clearing the workspace does not delete saved images.
  it("clears the editor without deleting stored images", () => {
    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    act(() => {
      result.current.setPrompt("Change the background");
    });

    act(() => {
      result.current.clearEditor();
    });

    expect(result.current.sourceId).toBeNull();
    expect(result.current.outputId).toBeNull();
    expect(result.current.prompt).toBe("");

    // Original remains available.
    expect(result.current.images).toHaveLength(1);
    expect(result.current.images[0].id).toBe(originalImage.id);

    expect(deleteEditorImage).not.toHaveBeenCalled();
  });

  // Verify that deletion requires explicit user confirmation.
  it("requires confirmation before deleting an image", async () => {
    vi.mocked(deleteEditorImage).mockResolvedValue({
      status: "DELETED",
    });

    const { result } = renderHook(() =>
      useImageEditor({
        initialImages: [originalImage],
        initialEdits: [],
      }),
    );

    act(() => {
      result.current.requestDelete(originalImage.id);
    });

    // Opening the dialog must not delete anything.
    expect(deleteEditorImage).not.toHaveBeenCalled();
    expect(result.current.pendingDeleteId).toBe(originalImage.id);

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(deleteEditorImage).toHaveBeenCalledWith(originalImage.id);

    expect(result.current.images).toHaveLength(0);
    expect(result.current.pendingDeleteId).toBeNull();
  });
});
