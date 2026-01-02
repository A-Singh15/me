"use client";

import { useEffect, useRef, useState } from "react";

interface StreamEvent {
  type: "chat_id" | "text" | "preview" | "error";
  id?: string;
  content?: string;
  url?: string;
  code?: string;
  message?: string;
}

interface StreamingHandlerProps {
  stream: ReadableStream<Uint8Array>;
  onText?: (text: string) => void;
  onChatId?: (chatId: string) => void;
  onPreview?: (url: string, code: string) => void;
  onComplete?: (fullText: string) => void;
  onError?: (error: Error) => void;
}

export function StreamingHandler({
  stream,
  onText,
  onChatId,
  onPreview,
  onComplete,
  onError,
}: StreamingHandlerProps) {
  const [_isProcessing, setIsProcessing] = useState(true);
  const fullTextRef = useRef("");
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) {
      return;
    }
    processedRef.current = true;

    const processStream = async () => {
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();

              if (data === "[DONE]") {
                continue;
              }

              try {
                const event: StreamEvent = JSON.parse(data);

                switch (event.type) {
                  case "chat_id":
                    if (event.id) {
                      onChatId?.(event.id);
                    }
                    break;

                  case "text":
                    if (event.content) {
                      fullTextRef.current += event.content;
                      onText?.(event.content);
                    }
                    break;

                  case "preview":
                    if (event.url && event.code) {
                      onPreview?.(event.url, event.code);
                    }
                    break;

                  case "error":
                    if (event.message) {
                      onError?.(new Error(event.message));
                    }
                    break;
                }
              } catch (_parseError) {
                // Skip invalid JSON
                console.debug("Skipping invalid SSE data:", data);
              }
            }
          }
        }

        // Process any remaining buffer
        if (buffer.startsWith("data: ")) {
          const data = buffer.slice(6).trim();
          if (data && data !== "[DONE]") {
            try {
              const event: StreamEvent = JSON.parse(data);
              if (event.type === "text" && event.content) {
                fullTextRef.current += event.content;
                onText?.(event.content);
              }
            } catch {
              // Ignore
            }
          }
        }

        setIsProcessing(false);
        onComplete?.(fullTextRef.current);
      } catch (error) {
        console.error("Stream processing error:", error);
        setIsProcessing(false);
        onError?.(error instanceof Error ? error : new Error("Stream failed"));
      }
    };

    processStream();
  }, [stream, onText, onChatId, onPreview, onComplete, onError]);

  return null;
}

// Hook version for more flexibility
export function useStreamingResponse(
  stream: ReadableStream<Uint8Array> | null,
) {
  const [text, setText] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!stream) {
      return;
    }

    let fullText = "";

    const processStream = async () => {
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") {
                continue;
              }

              try {
                const event: StreamEvent = JSON.parse(data);

                if (event.type === "chat_id" && event.id) {
                  setChatId(event.id);
                } else if (event.type === "text" && event.content) {
                  fullText += event.content;
                  setText(fullText);
                } else if (event.type === "preview") {
                  if (event.url) {
                    setPreviewUrl(event.url);
                  }
                  if (event.code) {
                    setCode(event.code);
                  }
                } else if (event.type === "error" && event.message) {
                  setError(new Error(event.message));
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }

        setIsComplete(true);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Stream failed"));
        setIsComplete(true);
      }
    };

    processStream();
  }, [stream]);

  return { text, chatId, previewUrl, code, isComplete, error };
}
