import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UIMessage } from "ai";

import { ChatWorkspace } from "./chat-workspace";

// Create reusable mocks.
const { mockUseChat, mockRefresh } = vi.hoisted(() => ({
  mockUseChat: vi.fn(),
  mockRefresh: vi.fn(),
}));

// Mock the Next.js App Router.
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mockRefresh,
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

// Mock the AI SDK hook.
vi.mock("@ai-sdk/react", () => ({
  useChat: mockUseChat,
}));

// Shared conversation props.
const defaultProps = {
  chatId: "test-chat-001",
  initialMessages: [] as UIMessage[],
};

// Shared AI SDK state.
const defaultChatState = {
  messages: [],
  status: "ready",
  error: undefined,
  sendMessage: vi.fn(),
  stop: vi.fn(),
  regenerate: vi.fn(),
};

describe("ChatWorkspace", () => {
  // Reset mocks before each test.
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseChat.mockReturnValue({
      ...defaultChatState,
    });
  });

  it("shows the welcome screen when empty", () => {
    render(<ChatWorkspace {...defaultProps} />);

    expect(
      screen.getByRole("textbox", {
        name: "Chat message",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Milicsi AI is responding..."),
    ).not.toBeInTheDocument();
  });

  it("renders a streamed AI text message", () => {
    const messages: UIMessage[] = [
      {
        id: "message-001",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Hello from Milicsi AI",
          },
        ],
      },
    ];

    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages,
      status: "streaming",
    });

    render(<ChatWorkspace {...defaultProps} />);

    expect(screen.getByText("Hello from Milicsi AI")).toBeInTheDocument();

    expect(screen.getByText("Milicsi AI is responding...")).toBeInTheDocument();
  });

  it("shows loading while waiting for AI", () => {
    const messages: UIMessage[] = [
      {
        id: "message-002",
        role: "user",
        parts: [
          {
            type: "text",
            text: "Explain JavaScript",
          },
        ],
      },
    ];

    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages,
      status: "submitted",
    });

    render(<ChatWorkspace {...defaultProps} />);

    expect(screen.getByText("Explain JavaScript")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Stop generating",
      }),
    ).toBeInTheDocument();
  });

  it("refreshes conversation history after AI finishes", () => {
    render(<ChatWorkspace {...defaultProps} />);

    // Get the options passed to useChat.
    const options = mockUseChat.mock.calls[0][0];

    // Simulate a completed AI response.
    options.onFinish();

    expect(mockRefresh).toHaveBeenCalledOnce();
  });
});
