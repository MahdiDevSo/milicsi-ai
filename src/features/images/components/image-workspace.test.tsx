import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ImageWorkspace } from "./image-workspace";

describe("ImageWorkspace", () => {
  it("renders the empty gallery", () => {
    render(<ImageWorkspace initialImages={[]} />);

    expect(
      screen.getByText("Your generated images will appear here."),
    ).toBeInTheDocument();
  });

  it("prevents generating an empty prompt", () => {
    render(<ImageWorkspace initialImages={[]} />);

    expect(
      screen.getByRole("button", {
        name: "Generate image",
      }),
    ).toBeDisabled();
  });

  it("accepts a valid prompt", () => {
    render(<ImageWorkspace initialImages={[]} />);

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Image prompt",
      }),
      {
        target: {
          value: "A futuristic Mogadishu city",
        },
      },
    );

    expect(
      screen.getByRole("button", {
        name: "Generate image",
      }),
    ).toBeEnabled();
  });
});
