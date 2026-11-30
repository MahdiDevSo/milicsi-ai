import { act, renderHook } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  uploadEditorImage,
  requestImageEdit,
} from "../services/image-editor.client";

import { useImageEditor } from "../hooks/use-image-editor";

vi.mock("../services/image-editor.client", () => ({
  uploadEditorImage: vi.fn(),
  requestImageEdit: vi.fn(),
  deleteEditorImage: vi.fn(),
  ImageDeleteConflictError: class extends Error {},
  ImageRequestError: class extends Error {},
}));

const sourceId = "11111111-1111-4111-8111-111111111111";

const outputId = "22222222-2222-4222-8222-222222222222";

const original = {
  id: sourceId,
  prompt: "Original",
  url: `/api/images/${sourceId}`,
};

function setup() {
  return renderHook(() =>
    useImageEditor({
      initialImages: [original],
      initialEdits: [],
    }),
  );
}

describe("Image Editor progress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reports real upload progress from the service", async () => {
    let finishUpload!: (value: typeof original) => void;

    vi.mocked(uploadEditorImage).mockImplementation(
      async (_file, onProgress) => {
        onProgress?.(50);

        return new Promise<typeof original>((resolve) => {
          finishUpload = resolve;
        });
      },
    );

    const { result } = setup();

    const file = new File(["test"], "image.png", {
      type: "image/png",
    });

    let upload!: Promise<void>;

    act(() => {
      upload = result.current.uploadImage(file);
    });

    expect(result.current.operation).toEqual({
      stage: "uploading",
      percentage: 50,
    });

    await act(async () => {
      finishUpload({
        id: outputId,
        prompt: "image.png",
        url: `/api/images/${outputId}`,
      });

      await upload;
    });

    expect(result.current.operation).toEqual({
      stage: "completed",
      message: "Image uploaded successfully.",
    });

    // The original remains in the image list.
    expect(result.current.images).toHaveLength(2);
  });

  it("shows an indeterminate AI state until completion", async () => {
    let finishEdit!: (
      value: Awaited<ReturnType<typeof requestImageEdit>>,
    ) => void;

    vi.mocked(requestImageEdit).mockImplementation(
      () =>
        new Promise((resolve) => {
          finishEdit = resolve;
        }),
    );

    const { result } = setup();

    act(() => {
      result.current.setPrompt("Change studio lighting");
    });

    let editing!: Promise<void>;

    act(() => {
      editing = result.current.generateEdit();
    });

    expect(result.current.operation.stage).toBe("editing");
    expect(result.current.isEditing).toBe(true);

    await act(async () => {
      finishEdit({
        editId: "33333333-3333-4333-8333-333333333333",
        sourceImageId: sourceId,
        image: {
          id: outputId,
          url: `/api/images/${outputId}`,
        },
        status: "COMPLETED",
      });

      await editing;
    });

    expect(result.current.operation.stage).toBe("completed");
    expect(result.current.outputId).toBe(outputId);
  });

  it("does not add a false result when editing fails", async () => {
    vi.mocked(requestImageEdit).mockRejectedValue(
      new Error("Internal provider failure"),
    );

    const { result } = setup();

    act(() => {
      result.current.setPrompt("Replace the background");
    });

    await act(async () => {
      await result.current.generateEdit();
    });

    expect(result.current.operation.stage).toBe("failed");
    expect(result.current.outputId).toBeNull();
    expect(result.current.images).toHaveLength(1);
    expect(result.current.history).toHaveLength(0);
    expect(result.current.isBusy).toBe(false);
  });

  it("keeps saved images when the editor is cleared", () => {
    const { result } = setup();

    act(() => {
      result.current.setPrompt("Change the background");
      result.current.clearEditor();
    });

    expect(result.current.images).toHaveLength(1);
    expect(result.current.history).toHaveLength(0);
    expect(result.current.sourceId).toBeNull();
    expect(result.current.operation.stage).toBe("idle");
  });
});
