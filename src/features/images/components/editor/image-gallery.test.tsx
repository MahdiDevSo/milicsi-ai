import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ImageGallery } from "./image-gallery";

const image = {
  id: "11111111-1111-4111-8111-111111111111",
  prompt: "Product photo",
  url: "/api/images/11111111-1111-4111-8111-111111111111",
};

describe("ImageGallery", () => {
  it("renders nothing when the gallery is empty", () => {
    const { container } = render(
      <ImageGallery
        images={[]}
        selectedImageId={null}
        isBusy={false}
        onSelect={vi.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("selects the clicked image", () => {
    const onSelect = vi.fn();

    render(
      <ImageGallery
        images={[image]}
        selectedImageId={null}
        isBusy={false}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Select image: Product photo",
      }),
    );

    expect(onSelect).toHaveBeenCalledWith(image.id);
  });

  it("disables selection while busy", () => {
    render(
      <ImageGallery
        images={[image]}
        selectedImageId={image.id}
        isBusy
        onSelect={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Select image: Product photo",
      }),
    ).toBeDisabled();
  });

  it("renders a download link for the image", () => {
    render(
      <ImageGallery
        images={[image]}
        selectedImageId={null}
        isBusy={false}
        onSelect={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("link", {
        name: "Download image: Product photo",
      }),
    ).toHaveAttribute("href", `/api/images/${image.id}?download=1`);
  });
});
