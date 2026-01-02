"use client";

import { useMemo } from "react";
import { CodeBlock } from "@/components/ai-elements/code-block";

interface MessageRendererProps {
  content: string;
  messageId?: string;
  role: "user" | "assistant";
  className?: string;
  isStreaming?: boolean;
}

// Parse markdown content into segments
function parseMarkdown(content: string) {
  const segments: Array<{
    type: "text" | "code";
    content: string;
    language?: string;
  }> = [];

  // Match code blocks with language
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = codeBlockRegex.exec(content);

  while (match !== null) {
    // Add text before code block
    if (match.index > lastIndex) {
      const textContent = content.slice(lastIndex, match.index).trim();
      if (textContent) {
        segments.push({ type: "text", content: textContent });
      }
    }

    // Add code block
    segments.push({
      type: "code",
      content: match[2].trim(),
      language: match[1] || "typescript",
    });

    lastIndex = match.index + match[0].length;
    match = codeBlockRegex.exec(content);
  }

  // Add remaining text
  if (lastIndex < content.length) {
    const textContent = content.slice(lastIndex).trim();
    if (textContent) {
      segments.push({ type: "text", content: textContent });
    }
  }

  return segments;
}

// Simple markdown text renderer
function MarkdownText({ content }: { content: string }) {
  // Convert markdown to simple HTML-like rendering
  const lines = content.split("\n");

  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        // Use a composite key to be more stable than just index
        const key = `${i}-${line.substring(0, 8)}`;

        // Headers
        if (line.startsWith("### ")) {
          return (
            <h3 key={key} className="font-semibold text-foreground text-lg">
              {line.slice(4)}
            </h3>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h2 key={key} className="font-bold text-foreground text-xl">
              {line.slice(3)}
            </h2>
          );
        }
        if (line.startsWith("# ")) {
          return (
            <h1 key={key} className="font-bold text-2xl text-foreground">
              {line.slice(2)}
            </h1>
          );
        }

        // Bullet points
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <li key={key} className="ml-4 list-disc text-foreground">
              <InlineMarkdown text={line.slice(2)} />
            </li>
          );
        }

        // Numbered lists
        const numberedMatch = line.match(/^(\d+)\.\s/);
        if (numberedMatch) {
          return (
            <li key={key} className="ml-4 list-decimal text-foreground">
              <InlineMarkdown text={line.slice(numberedMatch[0].length)} />
            </li>
          );
        }

        // Empty lines
        if (!line.trim()) {
          return <div key={key} className="h-2" />;
        }

        // Regular paragraph
        return (
          <p key={key} className="text-foreground leading-relaxed">
            <InlineMarkdown text={line} />
          </p>
        );
      })}
    </div>
  );
}

// Handle inline markdown (bold, italic, code, links)
function InlineMarkdown({ text }: { text: string }) {
  // Simple regex-based parsing for inline elements
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Bold **text**
    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
    if (boldMatch) {
      parts.push(
        <strong key={`bold-${key++}`} className="font-semibold">
          {boldMatch[1]}
        </strong>,
      );
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    // Italic *text*
    const italicMatch = remaining.match(/^\*(.+?)\*/);
    if (italicMatch) {
      parts.push(<em key={`em-${key++}`}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    // Inline code `code`
    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      parts.push(
        <code
          key={`code-${key++}`}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm"
        >
          {codeMatch[1]}
        </code>,
      );
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    // Links [text](url)
    const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/);
    if (linkMatch) {
      parts.push(
        <a
          key={`link-${key++}`}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {linkMatch[1]}
        </a>,
      );
      remaining = remaining.slice(linkMatch[0].length);
      continue;
    }

    // Regular character
    parts.push(remaining[0]);
    remaining = remaining.slice(1);
  }

  return <>{parts}</>;
}

export function MessageRenderer({
  content,
  role,
  className,
  isStreaming,
}: MessageRendererProps) {
  const segments = useMemo(() => parseMarkdown(content), [content]);

  // User messages are plain text
  if (role === "user") {
    return (
      <div className={className}>
        <p className="whitespace-pre-wrap text-foreground leading-relaxed">
          {content}
        </p>
      </div>
    );
  }

  // Assistant messages with markdown and code blocks
  return (
    <div className={className}>
      {segments.map((segment, index) => {
        const key = `${index}-${segment.type}-${segment.content.substring(0, 10)}`;
        if (segment.type === "code") {
          return (
            <div key={key} className="my-4">
              <CodeBlock
                code={segment.content}
                language={segment.language || "typescript"}
                showLineNumbers
              />
            </div>
          );
        }

        return (
          <div key={key} className="my-2">
            <MarkdownText content={segment.content} />
          </div>
        );
      })}

      {isStreaming && (
        <span className="inline-block h-4 w-2 animate-pulse bg-foreground/50" />
      )}
    </div>
  );
}
