"use client";

import { memo } from "react";
import { Streamdown } from "streamdown";
import { code } from "@streamdown/code";

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

// Reuse the same plugin configuration.
const plugins = { code };

// Render AI-generated Markdown and highlighted code.
export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
  isStreaming = false,
}: MarkdownRendererProps) {
  return (
    <Streamdown
      plugins={plugins}
      isAnimating={isStreaming}
      shikiTheme={["github-light", "github-dark"]}
      controls={{
        code: {
          copy: true,
          download: false,
        },
      }}
      disallowedElements={["img"]}
      className="milicsi-markdown min-w-0 w-full break-words text-sm leading-7 text-foreground"
    >
      {content}
    </Streamdown>
  );
});
