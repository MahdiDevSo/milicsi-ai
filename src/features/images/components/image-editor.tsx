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
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
      {/* Workspace heading */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6">
        <div className="min-w-0 space-y-1">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            AI Image Editor
          </h1>

          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
            Transform images with Milicsi AI. Your original image stays
            unchanged.
          </p>
        </div>

        {/* Workspace actions are separate from storage operations. */}
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={editor.isBusy}
            onClick={editor.clearEditor}
            className="h-9 gap-2 rounded-lg px-3 text-xs font-medium"
          >
            <Eraser className="size-4 shrink-0" aria-hidden="true" />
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
            className="h-9 gap-2 rounded-lg border-destructive/20 bg-destructive/5 px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4 shrink-0" aria-hidden="true" />
            Delete Selected
          </Button>
        </div>
      </header>

      {/* Single scrollable workspace */}
      <div className="workspace-scroll flex-1">
        {/* Responsive workspace */}
        <div className="mx-auto grid w-full max-w-400 min-w-0 grid-cols-1 items-start gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Image workspace */}
          <section className="min-w-0 space-y-4">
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

            {/* Choose an image already owned by this user */}
            <ImageGallery
              images={editor.images}
              selectedImageId={editor.sourceId}
              isBusy={editor.isBusy}
              onSelect={editor.selectImage}
            />
          </section>

          {/* Editing tools */}
          <aside className="min-w-0 space-y-3">
            {/* Upload a new source image */}
            <ImageUploader
              isBusy={editor.isBusy}
              isUploading={editor.isUploading}
              onUpload={editor.uploadImage}
              onError={editor.showError}
            />

            {/* Show real upload progress and confirmed operation states. */}
            <ImageOperationStatus operation={editor.operation} />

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
          </aside>
        </div>
      </div>

      {/* One shared confirmation dialog for all image actions. */}
      <ImageDeleteDialog
        open={editor.pendingDeleteId !== null}
        isDeleting={editor.isDeleting}
        onCancel={editor.cancelDelete}
        onConfirm={editor.confirmDelete}
      />
    </section>
  );
}
