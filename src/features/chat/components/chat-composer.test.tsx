import { act, fireEvent, render, screen } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UIMessage } from "ai";

import { ChatWorkspace } from "./chat-workspace";

// Reusable mocks.
const {
  mockUseChat,
  mockRefresh,
  mockSendMessage,
  mockStop,
  mockRegenerate,
  mockClearError,
} = vi.hoisted(() => ({
  mockUseChat: vi.fn(),
  mockRefresh: vi.fn(),
  mockSendMessage: vi.fn(),
  mockStop: vi.fn(),
  mockRegenerate: vi.fn(),
  mockClearError: vi.fn(),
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
  messages: [] as UIMessage[],
  status: "ready",
  error: undefined,

  sendMessage: mockSendMessage,
  stop: mockStop,
  regenerate: mockRegenerate,
  clearError: mockClearError,
};

// Reusable user message.
const userMessage: UIMessage = {
  id: "message-user-001",
  role: "user",
  parts: [
    {
      type: "text",
      text: "Explain JavaScript",
    },
  ],
};

// Reusable assistant message.
const assistantMessage: UIMessage = {
  id: "message-assistant-001",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hello from Milicsi AI",
    },
  ],
};

// Reusable empty assistant response.
const emptyAssistantMessage: UIMessage = {
  id: "message-assistant-empty",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "",
    },
  ],
};

describe("ChatWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockSendMessage.mockResolvedValue(undefined);
    mockRegenerate.mockResolvedValue(undefined);
    mockStop.mockResolvedValue(undefined);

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
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, assistantMessage],
      status: "streaming",
    });

    render(<ChatWorkspace {...defaultProps} />);

    expect(screen.getByText("Hello from Milicsi AI")).toBeInTheDocument();

    expect(screen.getByText("Milicsi AI is responding...")).toBeInTheDocument();
  });

  it("shows loading while waiting for AI", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage],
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

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onFinish({
        message: assistantMessage,
        messages: [userMessage, assistantMessage],
        isAbort: false,
        isDisconnect: false,
        isError: false,
        finishReason: "stop",
      });
    });

    expect(mockRefresh).toHaveBeenCalledOnce();
  });

  it("notifies the sidebar after a successful response", () => {
    const listener = vi.fn();

    window.addEventListener("milicsi:conversations-changed", listener);

    try {
      render(<ChatWorkspace {...defaultProps} />);

      const options = mockUseChat.mock.calls[0][0];

      act(() => {
        options.onFinish({
          message: assistantMessage,
          messages: [userMessage, assistantMessage],
          isAbort: false,
          isDisconnect: false,
          isError: false,
          finishReason: "stop",
        });
      });

      expect(listener).toHaveBeenCalledOnce();
    } finally {
      window.removeEventListener("milicsi:conversations-changed", listener);
    }
  });

  it("shows an error when AI returns an empty response", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, emptyAssistantMessage],
    });

    render(<ChatWorkspace {...defaultProps} />);

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onFinish({
        message: emptyAssistantMessage,
        messages: [userMessage, emptyAssistantMessage],
        isAbort: false,
        isDisconnect: false,
        isError: false,
        finishReason: "stop",
      });
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The AI returned an empty response. Please retry.",
    );

    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("handles AI connection interruptions", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage],
    });

    render(<ChatWorkspace {...defaultProps} />);

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onFinish({
        message: emptyAssistantMessage,
        messages: [userMessage],
        isAbort: false,
        isDisconnect: true,
        isError: false,
        finishReason: undefined,
      });
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The connection was interrupted. Please retry.",
    );

    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("handles failed AI generation", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage],
    });

    render(<ChatWorkspace {...defaultProps} />);

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onFinish({
        message: emptyAssistantMessage,
        messages: [userMessage],
        isAbort: false,
        isDisconnect: false,
        isError: true,
        finishReason: "error",
      });
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to generate a response. Please try again.",
    );

    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("handles AI SDK request errors", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage],
    });

    render(<ChatWorkspace {...defaultProps} />);

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onError(new Error("Provider service unavailable"));
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to generate a response. Please try again.",
    );
  });

  it("does not refresh after generation is aborted", () => {
    render(<ChatWorkspace {...defaultProps} />);

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onFinish({
        message: emptyAssistantMessage,
        messages: [userMessage],
        isAbort: true,
        isDisconnect: false,
        isError: false,
        finishReason: undefined,
      });
    });

    expect(mockRefresh).not.toHaveBeenCalled();

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows retry when the assistant response is missing", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage],
      status: "ready",
    });

    render(<ChatWorkspace {...defaultProps} />);

    expect(
      screen.getByRole("button", {
        name: "Retry response",
      }),
    ).toBeInTheDocument();
  });

  it("retries an incomplete AI response", async () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage],
      status: "ready",
    });

    render(<ChatWorkspace {...defaultProps} />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: "Retry response",
        }),
      );
    });

    expect(mockClearError).toHaveBeenCalledOnce();
    expect(mockRegenerate).toHaveBeenCalledOnce();
  });

  it("regenerates a completed assistant response", async () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, assistantMessage],
      status: "ready",
    });

    render(<ChatWorkspace {...defaultProps} />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: "Regenerate response",
        }),
      );
    });

    expect(mockClearError).toHaveBeenCalledOnce();
    expect(mockRegenerate).toHaveBeenCalledOnce();
  });

  it("handles regeneration failures", async () => {
    mockRegenerate.mockRejectedValueOnce(new Error("Regeneration failed"));

    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, assistantMessage],
      status: "ready",
    });

    render(<ChatWorkspace {...defaultProps} />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: "Regenerate response",
        }),
      );
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to regenerate the response. Please try again.",
    );
  });

  it("stops an active AI generation", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, assistantMessage],
      status: "streaming",
    });

    render(<ChatWorkspace {...defaultProps} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Stop generating",
      }),
    );

    expect(mockStop).toHaveBeenCalledOnce();
  });

  it("does not show regeneration while streaming", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, assistantMessage],
      status: "streaming",
    });

    render(<ChatWorkspace {...defaultProps} />);

    expect(
      screen.queryByRole("button", {
        name: "Regenerate response",
      }),
    ).not.toBeInTheDocument();
  });

  it("resets local errors when switching conversations", () => {
    const { rerender } = render(<ChatWorkspace {...defaultProps} />);

    const options = mockUseChat.mock.calls[0][0];

    act(() => {
      options.onError(new Error("Temporary provider error"));
    });

    expect(screen.getByRole("alert")).toBeInTheDocument();

    rerender(<ChatWorkspace chatId="test-chat-002" initialMessages={[]} />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not render empty assistant messages", () => {
    mockUseChat.mockReturnValue({
      ...defaultChatState,
      messages: [userMessage, emptyAssistantMessage],
    });

    render(<ChatWorkspace {...defaultProps} />);

    expect(screen.getByText("Explain JavaScript")).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Regenerate response",
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Retry response",
      }),
    ).toBeInTheDocument();
  });
});
