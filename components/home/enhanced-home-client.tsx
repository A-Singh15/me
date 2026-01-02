"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  AnimatedHero,
  AnimatedSuggestion,
  EnhancedPromptInput,
  EnhancedPromptInputSubmit,
  EnhancedPromptInputTextarea,
  EnhancedPromptInputToolbar,
  StreamingIndicator,
} from "@/components/ai-elements/enhanced-prompt-input";
import {
  clearPromptFromStorage,
  createImageAttachment,
  createImageAttachmentFromStored,
  type ImageAttachment,
  loadPromptFromStorage,
  PromptInputImageButton,
  PromptInputImagePreview,
  PromptInputMicButton,
  PromptInputTools,
  savePromptToStorage,
} from "@/components/ai-elements/prompt-input";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { PreviewPanel } from "@/components/chat/preview-panel";
import { ModelSelector } from "@/components/model-selector";
import { AppHeader } from "@/components/shared/app-header";
import { ResizableLayout } from "@/components/shared/resizable-layout";
import { StreamingHandler } from "@/components/streaming-handler";
import { ShaderBackground } from "@/components/ui/shader-effects";
import { DEFAULT_MODEL } from "@/lib/models";

// Component that uses useSearchParams - needs to be wrapped in Suspense
function SearchParamsHandler({ onReset }: { onReset: () => void }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const reset = searchParams.get("reset");
    if (reset === "true") {
      onReset();
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("reset");
      window.history.replaceState({}, "", newUrl.pathname);
    }
  }, [searchParams, onReset]);

  return null;
}

const SUGGESTIONS = [
  "Landing page",
  "Todo app",
  "Dashboard",
  "Blog",
  "E-commerce",
  "Portfolio",
  "Chat app",
  "Calculator",
];

export function EnhancedHomeClient() {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showChatInterface, setShowChatInterface] = useState(false);
  const [attachments, setAttachments] = useState<ImageAttachment[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL.id);
  const [isFocused, setIsFocused] = useState(false);
  const [chatHistory, setChatHistory] = useState<
    Array<{
      type: "user" | "assistant";
      content: string;
      isStreaming?: boolean;
      stream?: ReadableStream<Uint8Array> | null;
    }>
  >([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [currentChat, setCurrentChat] = useState<{
    id: string;
    demo?: string;
  } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleReset = () => {
    setShowChatInterface(false);
    setChatHistory([]);
    setCurrentChatId(null);
    setCurrentChat(null);
    setMessage("");
    setAttachments([]);
    setIsLoading(false);
    setIsFullscreen(false);
    setRefreshKey((prev) => prev + 1);
    clearPromptFromStorage();

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 0);
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }

    const storedData = loadPromptFromStorage();
    if (storedData) {
      setMessage(storedData.message);
      if (storedData.attachments.length > 0) {
        const restoredAttachments = storedData.attachments.map(
          createImageAttachmentFromStored,
        );
        setAttachments(restoredAttachments);
      }
    }
  }, []);

  useEffect(() => {
    if (message.trim() || attachments.length > 0) {
      savePromptToStorage(message, attachments);
    } else {
      clearPromptFromStorage();
    }
  }, [message, attachments]);

  const handleImageFiles = async (files: File[]) => {
    try {
      const newAttachments = await Promise.all(
        files.map((file) => createImageAttachment(file)),
      );
      setAttachments((prev) => [...prev, ...newAttachments]);
    } catch (error) {
      console.error("Error processing image files:", error);
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  const handleDragOver = () => setIsDragOver(true);
  const handleDragLeave = () => setIsDragOver(false);
  const handleDrop = () => setIsDragOver(false);

  const getErrorMessage = async (response: Response) => {
    let errorMessage =
      "Sorry, there was an error processing your message. Please try again.";
    try {
      const errorData = await response.json();
      if (errorData.message) {
        errorMessage = errorData.message;
      } else if (response.status === 429) {
        errorMessage =
          "You have exceeded your maximum number of messages for the day. Please try again later.";
      }
    } catch {
      if (response.status === 429) {
        errorMessage =
          "You have exceeded your maximum number of messages for the day. Please try again later.";
      }
    }
    return errorMessage;
  };

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!message.trim() || isLoading) {
      return;
    }

    const userMessage = message.trim();
    const currentAttachments = [...attachments];

    clearPromptFromStorage();
    setMessage("");
    setAttachments([]);
    setShowChatInterface(true);
    setChatHistory([{ type: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          streaming: true,
          model: selectedModel,
          attachments: currentAttachments.map((att) => ({ url: att.dataUrl })),
        }),
      });

      if (!response.ok) {
        const errorMessage = await getErrorMessage(response);
        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("No response body for streaming");
      }

      setIsLoading(false);
      setChatHistory((prev) => [
        ...prev,
        {
          type: "assistant",
          content: "",
          isStreaming: true,
          stream: response.body,
        },
      ]);
    } catch (error) {
      console.error("Error creating chat:", error);
      setIsLoading(false);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Sorry, there was an error processing your message.";
      setChatHistory((prev) => [
        ...prev,
        { type: "assistant", content: errorMessage },
      ]);
    }
  };

  const handleChatId = (chatId: string) => {
    if (!currentChatId) {
      setCurrentChatId(chatId);
      setCurrentChat({ id: chatId });
      window.history.pushState(null, "", `/chats/${chatId}`);
    }
  };

  const handleStreamText = (text: string) => {
    setChatHistory((prev) => {
      const updated = [...prev];
      const lastIndex = updated.length - 1;
      if (lastIndex >= 0 && updated[lastIndex].isStreaming) {
        updated[lastIndex] = {
          ...updated[lastIndex],
          content: updated[lastIndex].content + text,
        };
      }
      return updated;
    });
  };

  const handlePreview = (url: string, _code: string) => {
    setCurrentChat((prev) => (prev ? { ...prev, demo: url } : null));
  };

  const handleStreamingComplete = (fullText: string) => {
    setIsLoading(false);
    setChatHistory((prev) => {
      const updated = [...prev];
      const lastIndex = updated.length - 1;
      if (lastIndex >= 0 && updated[lastIndex].isStreaming) {
        updated[lastIndex] = {
          ...updated[lastIndex],
          content: fullText,
          isStreaming: false,
          stream: undefined,
        };
      }
      return updated;
    });
  };

  const handleChatSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!message.trim() || isLoading || !currentChatId) {
      return;
    }

    const userMessage = message.trim();
    setMessage("");
    setIsLoading(true);
    setChatHistory((prev) => [...prev, { type: "user", content: userMessage }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          chatId: currentChatId,
          streaming: true,
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        const errorMessage = await getErrorMessage(response);
        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("No response body for streaming");
      }

      setIsLoading(false);
      setChatHistory((prev) => [
        ...prev,
        {
          type: "assistant",
          content: "",
          isStreaming: true,
          stream: response.body,
        },
      ]);
    } catch (error) {
      console.error("Error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Sorry, there was an error processing your message.";
      setChatHistory((prev) => [
        ...prev,
        { type: "assistant", content: errorMessage },
      ]);
      setIsLoading(false);
    }
  };

  // Get active stream for the streaming handler
  const activeStream = chatHistory.find(
    (msg) => msg.isStreaming && msg.stream,
  )?.stream;

  if (showChatInterface) {
    return (
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-gray-50 dark:bg-black">
        <Suspense fallback={null}>
          <SearchParamsHandler onReset={handleReset} />
        </Suspense>

        {/* Shader background for chat interface */}
        <ShaderBackground colorScheme="cyan" intensity={0.2} />

        <div className="relative z-10">
          <AppHeader />

          <ResizableLayout
            className="h-[calc(100vh-64px)]"
            leftPanel={
              <>
                <ChatMessages chatHistory={chatHistory} isLoading={isLoading} />
                <ChatInput
                  message={message}
                  setMessage={setMessage}
                  onSubmit={handleChatSendMessage}
                  isLoading={isLoading}
                  showSuggestions={false}
                  selectedModel={selectedModel}
                  onModelChange={setSelectedModel}
                />
              </>
            }
            rightPanel={
              <PreviewPanel
                currentChat={currentChat}
                isFullscreen={isFullscreen}
                setIsFullscreen={setIsFullscreen}
                refreshKey={refreshKey}
                setRefreshKey={setRefreshKey}
              />
            }
          />
        </div>

        {/* Stream handler */}
        {activeStream && (
          <StreamingHandler
            stream={activeStream}
            onChatId={handleChatId}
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

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-gray-50 dark:bg-black">
      <Suspense fallback={null}>
        <SearchParamsHandler onReset={handleReset} />
      </Suspense>

      {/* Shader background */}
      <ShaderBackground colorScheme="cyan" intensity={0.3} />

      <div className="relative z-10">
        <AppHeader />

        <div className="flex min-h-[calc(100vh-64px)] flex-1 items-center justify-center px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-4xl">
            {/* Animated Hero with Shader Orb */}
            <div className="mb-12">
              <AnimatedHero
                title="PrimetymeAI"
                subtitle="Powered by PrimetymeAI"
                isFocused={isFocused}
                isStreaming={isLoading}
                showOrb={true}
              />
            </div>

            {/* Model Selector */}
            <div className="mx-auto mb-4 max-w-2xl">
              <ModelSelector
                value={selectedModel}
                onChange={setSelectedModel}
              />
            </div>

            {/* Enhanced Prompt Input with Shader Effects */}
            <div className="mx-auto max-w-2xl">
              <EnhancedPromptInput
                onSubmit={handleSendMessage}
                className="relative w-full"
                onImageDrop={handleImageFiles}
                isDragOver={isDragOver}
                isFocused={isFocused}
                onFocusChange={setIsFocused}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                enableShaders={true}
                colorScheme="cyan"
              >
                <PromptInputImagePreview
                  attachments={attachments}
                  onRemove={handleRemoveAttachment}
                />
                <EnhancedPromptInputTextarea
                  ref={textareaRef}
                  onChange={(e) => setMessage(e.target.value)}
                  value={message}
                  placeholder="Describe what you want to build..."
                  className="min-h-20 text-base"
                  disabled={isLoading}
                  onFocusChange={setIsFocused}
                />
                <EnhancedPromptInputToolbar>
                  <PromptInputTools>
                    <PromptInputImageButton
                      onImageSelect={handleImageFiles}
                      disabled={isLoading}
                    />
                  </PromptInputTools>
                  <PromptInputTools>
                    <PromptInputMicButton
                      onTranscript={(transcript) => {
                        setMessage(
                          (prev) => prev + (prev ? " " : "") + transcript,
                        );
                      }}
                      onError={(error) =>
                        console.error("Speech recognition error:", error)
                      }
                      disabled={isLoading}
                    />
                    <EnhancedPromptInputSubmit
                      disabled={!message.trim() || isLoading}
                      status={isLoading ? "streaming" : "ready"}
                    />
                  </PromptInputTools>
                </EnhancedPromptInputToolbar>
              </EnhancedPromptInput>
            </div>

            {/* Streaming Indicator */}
            <div className="mt-4 flex justify-center">
              <StreamingIndicator isVisible={isLoading} />
            </div>

            {/* Animated Suggestions */}
            <div className="mx-auto mt-6 max-w-2xl">
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((suggestion, index) => (
                  <AnimatedSuggestion
                    key={suggestion}
                    suggestion={suggestion}
                    delay={index}
                    onClick={() => {
                      setMessage(suggestion);
                      setTimeout(() => {
                        const form = textareaRef.current?.form;
                        if (form) {
                          form.requestSubmit();
                        }
                      }, 0);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-16 text-center text-muted-foreground text-sm">
              <p>Powered by PrimetymeAI + Groq</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
