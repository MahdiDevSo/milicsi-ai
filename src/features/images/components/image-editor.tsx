"use client";

import { Eraser, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ImageUploader } from "./editor/image-uploader";
import { ImageGallery } from "./editor/image-gallery";
import { ImageComparison } from "./editor/image-comparison";
import { ImageEditForm } from "./editor/image-edit-form";
import { ImageEditHistory } from "./editor/image-edit-history";
import { ImageDeleteDialog } from "./editor/image-delete-dialog";
import { ImageOperationStatus } from "./editor/image-operation-status";

import { useImageEditor } from "../hooks/use-image-editor";

import type { ImageEditorProps } from "../types/image-editor.types";

/**
 * Milicsi AI Image Editor workspace.
 *
 * Composes reusable UI components and connects them
 * to the editor workflow hook.
 *
 * UI components do not access the database or AI provider.
 */
export function ImageEditor({ initialImages, initialEdits }: ImageEditorProps) {
  const editor = useImageEditor({
    initialImages,
    initialEdits,
  });

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        {/* Workspace heading */}
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">
            AI Image Editor
          </h1>

          <p className="text-sm text-muted-foreground">
            Transform images with Milicsi AI. Your original image stays
            unchanged.
          </p>
        </header>

        {/* Workspace actions are separate from storage operations. */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={editor.isBusy}
            onClick={editor.clearEditor}
          >
            <Eraser className="mr-2 size-4" aria-hidden="true" />
            Clear Editor
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={editor.isBusy || !editor.sourceId}
            onClick={() => {
              if (editor.sourceId) {
                editor.requestDelete(editor.sourceId);
              }
            }}
            className="text-destructive"
          >
            <Trash2 className="mr-2 size-4" aria-hidden="true" />
            Delete Selected
          </Button>
        </div>

        {/* Upload a new source image */}
        <ImageUploader
          isBusy={editor.isBusy}
          isUploading={editor.isUploading}
          onUpload={editor.uploadImage}
          onError={editor.showError}
        />

        {/* Show real upload progress and confirmed operation states. */}
        <ImageOperationStatus operation={editor.operation} />

        {/* Choose an image already owned by this user */}
        <ImageGallery
          images={editor.images}
          selectedImageId={editor.sourceId}
          isBusy={editor.isBusy}
          onSelect={editor.selectImage}
        />

        {/* Compare selected source and current output */}
        <ImageComparison
          source={editor.source}
          outputId={editor.outputId}
          images={editor.images}
          isBusy={editor.isBusy}
          isEditing={editor.isEditing}
          onReEdit={editor.handleReEdit}
          onDelete={editor.requestDelete}
        />

        {/* Edit prompt and AI request */}
        <ImageEditForm
          prompt={editor.prompt}
          error={editor.error}
          isBusy={editor.isBusy}
          isEditing={editor.isEditing}
          canEdit={editor.canEdit}
          onPromptChange={editor.setPrompt}
          onGenerate={editor.generateEdit}
        />

        {/* Persisted image editing history */}
        <ImageEditHistory
          history={editor.history}
          images={editor.images}
          isBusy={editor.isBusy}
          onReEdit={editor.handleReEdit}
          onViewComparison={editor.viewComparison}
        />
      </div>

      {/* One shared confirmation dialog for all image actions. */}
      <ImageDeleteDialog
        open={editor.pendingDeleteId !== null}
        isDeleting={editor.isDeleting}
        onCancel={editor.cancelDelete}
        onConfirm={editor.confirmDelete}
      />
    </main>
  );
}
