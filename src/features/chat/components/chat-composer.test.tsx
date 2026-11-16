import { fireEvent, render, screen } from "@testing-library/react";

import { describe, expect, it, vi } from "vitest";

import { ChatComposer } from "./chat-composer";

describe("ChatComposer", () => {
  it("prevents empty messages", () => {
    render(
      <ChatComposer onSendMessage={vi.fn()} onStop={vi.fn()} isBusy={false} />,
    );

    expect(
      screen.getByRole("button", {
        name: "Send message",
      }),
    ).toBeDisabled();
  });

  it("sends trimmed text", () => {
    const onSendMessage = vi.fn();

    render(
      <ChatComposer
        onSendMessage={onSendMessage}
        onStop={vi.fn()}
        isBusy={false}
      />,
    );

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Chat message",
      }),
      {
        target: {
          value: "  Hello Garaad AI  ",
        },
      },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Send message",
      }),
    );

    expect(onSendMessage).toHaveBeenCalledWith("Hello Garaad AI");
  });

  it("shows Stop while AI is busy", () => {
    const onStop = vi.fn();

    render(
      <ChatComposer onSendMessage={vi.fn()} onStop={onStop} isBusy={true} />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Stop generating",
      }),
    );

    expect(onStop).toHaveBeenCalledOnce();
  });
});
