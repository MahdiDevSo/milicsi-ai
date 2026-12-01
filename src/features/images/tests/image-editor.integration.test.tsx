import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ImageEditor } from "../components/image-editor";

import {
  requestImageEdit,
  uploadEditorImage,
} from "../services/image-editor.client";

// Mock only the external API boundary.
// Keep the editor UI and React state real.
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

const originalId = "11111111-1111-4111-8111-111111111111";
const editedId = "22222222-2222-4222-8222-222222222222";
const editId = "33333333-3333-4333-8333-333333333333";

const originalImage = {
  id: originalId,
  prompt: "Original product photo",
  url: `/api/images/${originalId}`,
};

function renderEditor() {
  return render(
    <ImageEditor initialImages={[originalImage]} initialEdits={[]} />,
  );
}

describe("ImageEditor integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all main workspace sections", () => {
    renderEditor();

    expect(
      screen.getByRole("heading", {
        name: "AI Image Editor",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Your images",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Edit history",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("textbox", {
        name: "Describe your changes",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("tablist", {
        name: "Canvas view",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Generate edit",
      }),
    ).toBeDisabled();
  });

  it("creates an edit and preserves the original", async () => {
    vi.mocked(requestImageEdit).mockResolvedValue({
      editId,
      sourceImageId: originalId,
      image: {
        id: editedId,
        url: `/api/images/${editedId}`,
      },
      status: "COMPLETED",
    });

    renderEditor();

    // Type instructions into the editor.
    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Describe your changes",
      }),
      {
        target: {
          value: "Replace the studio background",
        },
      },
    );

    // Submit the edit request.
    fireEvent.click(
      screen.getByRole("button", {
        name: "Generate edit",
      }),
    );

    await waitFor(() => {
      expect(requestImageEdit).toHaveBeenCalledWith({
        sourceImageId: originalId,
        prompt: "Replace the studio background",
        requestKey: expect.any(String),
      });
    });

    // Wait until the edited image becomes available.
    await waitFor(() => {
      expect(
        screen.getByRole("tab", {
          name: "Edited",
        }),
      ).toBeEnabled();
    });

    // Open the edited image preview.
    fireEvent.click(
      screen.getByRole("tab", {
        name: "Edited",
      }),
    );

    expect(
      await screen.findByRole("img", {
        name: "AI-edited image",
      }),
    ).toHaveAttribute("src", `/api/images/${editedId}`);

    // Both images must remain in the gallery.
    expect(
      screen.getByRole("button", {
        name: "Select image: Original product photo",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Select image: Replace the studio background",
      }),
    ).toBeInTheDocument();

    // History records the completed edit.
    expect(screen.getByText(/Edit V1/i)).toBeInTheDocument();
    expect(screen.getByText(/^completed$/i)).toBeInTheDocument();

    // Download points to the edited image ID.
    expect(
      screen.getByRole("link", {
        name: /^Edited$/,
      }),
    ).toHaveAttribute("href", `/api/images/${editedId}?download=1`);
  });

  it("selects an edited image as the next source", async () => {
    vi.mocked(requestImageEdit).mockResolvedValue({
      editId,
      sourceImageId: originalId,
      image: {
        id: editedId,
        url: `/api/images/${editedId}`,
      },
      status: "COMPLETED",
    });

    renderEditor();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Describe your changes",
      }),
      {
        target: {
          value: "Improve the lighting",
        },
      },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Generate edit",
      }),
    );

    // Multiple Re-edit actions exist in the workspace.
    const reEditButtons = await screen.findAllByRole("button", {
      name: /^Re-edit$/,
    });

    fireEvent.click(reEditButtons[0]);

    // Current result is cleared, not deleted.
    await waitFor(() => {
      expect(
        screen.getByRole("img", {
          name: "Original selected image",
        }),
      ).toHaveAttribute("src", `/api/images/${editedId}`);
    });

    // Both versions remain in the image gallery.
    expect(
      screen.getByRole("button", {
        name: "Select image: Original product photo",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Select image: Improve the lighting",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Describe a change on the right. The edited result appears here.",
      ),
    ).toBeInTheDocument();
  });

  it("shows a safe message when editing fails", async () => {
    vi.mocked(requestImageEdit).mockRejectedValue(
      new Error("Provider unavailable"),
    );

    renderEditor();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Describe your changes",
      }),
      {
        target: {
          value: "Change the background",
        },
      },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Generate edit",
      }),
    );

    await waitFor(() => {
      const alerts = screen.getAllByRole("alert");

      expect(
        alerts.some((alert) =>
          alert.textContent?.includes(
            "Unable to confirm the image edit. Check history before trying again.",
          ),
        ),
      ).toBe(true);
    });

    // A failed operation must not create a fake output.
    expect(
      screen.getByRole("tab", {
        name: "Edited",
      }),
    ).toBeDisabled();

    expect(
      screen.queryByRole("img", {
        name: "AI-edited image",
      }),
    ).not.toBeInTheDocument();

    expect(screen.getByText(/No edits yet/i)).toBeInTheDocument();
  });

  it("uploads a new source and keeps the existing image", async () => {
    const uploadedId = "44444444-4444-4444-8444-444444444444";

    vi.mocked(uploadEditorImage).mockResolvedValue({
      id: uploadedId,
      prompt: "uploaded.png",
      url: `/api/images/${uploadedId}`,
    });

    const { container } = renderEditor();

    // react-dropzone provides the native file input.
    const fileInput = container.querySelector('input[type="file"]');

    expect(fileInput).not.toBeNull();

    const file = new File(["test image bytes"], "uploaded.png", {
      type: "image/png",
    });

    fireEvent.change(fileInput!, {
      target: {
        files: [file],
      },
    });

    await waitFor(() => {
      expect(uploadEditorImage).toHaveBeenCalledWith(
        file,
        expect.any(Function),
      );
    });

    expect(
      await screen.findByRole("button", {
        name: "Select image: uploaded.png",
      }),
    ).toBeInTheDocument();

    // The original gallery item must still exist.
    expect(
      screen.getByRole("button", {
        name: "Select image: Original product photo",
      }),
    ).toBeInTheDocument();
  });
});
