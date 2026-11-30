import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ImageEditor } from "@/features/images/components/image-editor";

describe("ImageEditor", () => {
  it("renders the upload interface", () => {
    render(<ImageEditor initialImages={[]} initialEdits={[]} />);

    expect(
      screen.getByText("Drag an image here or click to browse"),
    ).toBeInTheDocument();
  });

  it("disables editing when no image is selected", () => {
    render(<ImageEditor initialImages={[]} initialEdits={[]} />);

    expect(
      screen.getByRole("button", {
        name: "Generate edit",
      }),
    ).toBeDisabled();
  });

  it("shows an existing image in the gallery", () => {
    render(
      <ImageEditor
        initialImages={[
          {
            id: "image-1",
            prompt: "Test image",
            url: "/api/images/image-1",
          },
        ]}
        initialEdits={[]}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Select image: Test image",
      }),
    ).toBeInTheDocument();
  });

  it("shows empty edit history", () => {
    render(<ImageEditor initialImages={[]} initialEdits={[]} />);

    expect(screen.getByText("No edits yet.")).toBeInTheDocument();
  });
});
