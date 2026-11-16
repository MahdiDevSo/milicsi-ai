import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChatWorkspace } from "./chat-workspace";

// Test wrapper that simulates ChatShell's key reset
function TestChatApp() {
  const [chatKey, setChatKey] = useState(0);

  return (
    <div>
      <button type="button" onClick={() => setChatKey((key) => key + 1)}>
        New chat
      </button>

      <ChatWorkspace key={chatKey} />
    </div>
  );
}

describe("ChatWorkspace", () => {
  it("displays the welcome screen initially", () => {
    render(<TestChatApp />);

    expect(screen.getByText("What can I help you with?")).toBeInTheDocument();
  });

  it("adds a local user message", () => {
    render(<TestChatApp />);

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Chat message",
      }),
      { target: { value: "Hello Garaad AI" } },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Send message",
      }),
    );

    expect(screen.getByText("Hello Garaad AI")).toBeInTheDocument();
  });

  it("resets messages when New Chat is clicked", () => {
    render(<TestChatApp />);

    const input = screen.getByRole("textbox", {
      name: "Chat message",
    });

    fireEvent.change(input, {
      target: { value: "My old message" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Send message",
      }),
    );

    expect(screen.getByText("My old message")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "New chat",
      }),
    );

    expect(screen.queryByText("My old message")).not.toBeInTheDocument();

    expect(screen.getByText("What can I help you with?")).toBeInTheDocument();
  });

  it("prevents submitting an empty message", () => {
    render(<TestChatApp />);

    expect(
      screen.getByRole("button", {
        name: "Send message",
      }),
    ).toBeDisabled();
  });
});
