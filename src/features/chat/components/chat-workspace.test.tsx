import { render, screen } from "@testing-library/react";
import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ChatWorkspace } from "./chat-workspace";

// Mock AI requests. Tests never call OpenRouter.
vi.mock("@ai-sdk/react", () => ({
  useChat: vi.fn(),
}));

const mockUseChat = vi.mocked(useChat);

// Set the simulated AI chat state.
function mockChat(
  messages: UIMessage[] = [],
  status: "ready" | "submitted" | "streaming" | "error" = "ready",
) {
  mockUseChat.mockReturnValue({
    messages,
    status,
    error: undefined,
    sendMessage: vi.fn(),
    stop: vi.fn(),
    regenerate: vi.fn(),
  } as unknown as ReturnType<typeof useChat>);
}

describe("ChatWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockChat();
  });

  it("shows the welcome screen when empty", () => {
    render(<ChatWorkspace />);

    expect(screen.getByText("What can I help you with?")).toBeInTheDocument();
  });

  it("renders a streamed AI text message", () => {
    mockChat([
      {
        id: "assistant-1",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Hello from Garaad AI",
          },
        ],
      },
    ]);

    render(<ChatWorkspace />);

    expect(screen.getByText("Hello from Garaad AI")).toBeInTheDocument();
  });

  it("shows loading while waiting for AI", () => {
    mockChat(
      [
        {
          id: "user-1",
          role: "user",
          parts: [{ type: "text", text: "Hello" }],
        },
      ],
      "submitted",
    );

    render(<ChatWorkspace />);

    expect(
      screen.getByRole("status", {
        name: "AI is responding",
      }),
    ).toBeInTheDocument();
  });
});
