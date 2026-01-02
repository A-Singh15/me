"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  clearPromptFromStorage,
  type ImageAttachment,
} from "@/components/ai-elements/prompt-input";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { PreviewPanel } from "@/components/chat/preview-panel";
import { AppHeader } from "@/components/shared/app-header";
import { ResizableLayout } from "@/components/shared/resizable-layout";
import { StreamingHandler } from "@/components/streaming-handler";
import { useChat } from "@/hooks/use-chat";
import { useEventListener } from "@/hooks/use-event-listner";
import { cn } from "@/lib/utils";

export function ChatDetailClient() {
  const params = useParams();
  const chatId = params.chatId as string;
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [attachments, setAttachments] = useState<ImageAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    message,
    setMessage,
    currentChat,
    isLoading,
    setIsLoading,
    chatHistory,
    isLoadingChat,
    selectedModel,
    setSelectedModel,
    handleSendMessage,
    handleStreamingComplete,
  } = useChat(chatId);

  // Get active stream for the streaming handler
  const activeStream = chatHistory.find(
    (msg) => msg.isStreaming && msg.stream,
  )?.stream;

  // Handle streaming text updates
  const handleStreamText = (_text: string) => {
    // This is handled by updating chatHistory in the parent
  };

  // Handle preview updates
  const handlePreview = (_url: string, _code: string) => {
    // Update current chat demo URL via SWR mutation
  };

  const handleSubmitWithAttachments = (
    e: React.FormEvent<HTMLFormElement>,
    attachmentUrls?: Array<{ url: string }>,
  ) => {
    clearPromptFromStorage();
    setAttachments([]);
    return handleSendMessage(e, attachmentUrls);
  };

  useEventListener<Window, "keydown">("keydown", (event) => {
    if (event.key === "Escape" && isFullscreen) {
      setIsFullscreen(false);
    }
  });

  useEffect(() => {
    if (textareaRef.current && !isLoadingChat) {
      textareaRef.current.focus();
    }
  }, [isLoadingChat]);

  return (
    <div
      className={cn(
        "min-h-screen bg-gray-50 dark:bg-black",
        isFullscreen && "fixed inset-0 z-50",
      )}
    >
      <AppHeader />

      <ResizableLayout
        className="h-[calc(100vh-64px)]"
        leftPanel={
          <>
            <ChatMessages chatHistory={chatHistory} isLoading={isLoading} />

            <ChatInput
              message={message}
              setMessage={setMessage}
              onSubmit={handleSubmitWithAttachments}
              isLoading={isLoading}
              showSuggestions={false}
              attachments={attachments}
              onAttachmentsChange={setAttachments}
              textareaRef={textareaRef}
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
            />
          </>
        }
        rightPanel={
          <PreviewPanel
            currentChat={currentChat || null}
            isFullscreen={isFullscreen}
            setIsFullscreen={setIsFullscreen}
            refreshKey={refreshKey}
            setRefreshKey={setRefreshKey}
          />
        }
      />

      {/* Stream handler */}
      {activeStream && (
        <StreamingHandler
          stream={activeStream}
          onText={handleStreamText}
          onPreview={handlePreview}
          onComplete={handleStreamingComplete}
          onError={(error) => {
            console.error("Streaming error:", error);
            setIsLoading(false);
          }}
        />
      )}
    </div>
  );
}
