import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MarkdownRenderer } from "./markdown-renderer";

describe("MarkdownRenderer", () => {
  it("renders Markdown headings", () => {
    render(<MarkdownRenderer content="## Hello Milicsi AI" />);

    expect(
      screen.getByRole("heading", {
        name: "Hello Milicsi AI",
        level: 2,
      }),
    ).toBeInTheDocument();
  });

  it("renders bold Markdown content", () => {
    render(<MarkdownRenderer content="**AI Engineering**" />);

    // Verify the Markdown content is rendered.
    expect(
      screen.getByText("AI Engineering", { exact: true }),
    ).toBeInTheDocument();

    // Verify raw Markdown syntax is not displayed.
    expect(screen.queryByText("**AI Engineering**")).not.toBeInTheDocument();
  });

  it("renders Markdown lists", () => {
    render(<MarkdownRenderer content={"- React\n- Next.js"} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("blocks remote Markdown images", () => {
    render(
      <MarkdownRenderer content="![External image](https://example.com/image.png)" />,
    );

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
