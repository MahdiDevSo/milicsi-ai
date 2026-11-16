/* Chat message roles */
export type ChatRole = "user" | "assistant";

/* Shared message structure */
export interface ChatMessageData {
  id: string;
  role: ChatRole;
  content: string;
}
