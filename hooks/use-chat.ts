import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import useSWR, { mutate } from "swr";
import { useStreaming } from "@/contexts/streaming-context";
import { DEFAULT_MODEL } from "@/lib/models";
import type { Chat, ChatData, ChatMessage } from "@/types/chat";

/**
 * Custom hook for managing chat state and interactions.
 */
export function useChat(chatId: string) {
  const router = useRouter();
  const { handoff, clearHandoff } = useStreaming();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL.id);

  // Use SWR to fetch chat data
  const { data: currentChat, isLoading: isLoadingChat } = useSWR<Chat>(
    chatId ? `/api/chats/${chatId}` : null,
    {
      onError: (error) => {
        console.error("Error loading chat:", error);
        router.push("/");
      },
      onSuccess: (chat) => {
        if (
          chat.messages &&
          chatHistory.length === 0 &&
          !(handoff.chatId === chatId && handoff.stream)
        ) {
          setChatHistory(
            chat.messages.map((msg) => ({
              type: msg.role,
              content: msg.content,
            })),
          );
        }
      },
    },
  );

  // Handle streaming from context (when redirected from homepage)
  useEffect(() => {
    if (handoff.chatId === chatId && handoff.stream && handoff.userMessage) {
      const userMessage = handoff.userMessage;

      setChatHistory((prev) => [
        ...prev,
        { type: "user", content: userMessage },
      ]);

      setIsStreaming(true);
      setChatHistory((prev) => [
        ...prev,
        {
          type: "assistant",
          content: "",
          isStreaming: true,
          stream: handoff.stream,
        },
      ]);

      clearHandoff();
    }
  }, [chatId, handoff, clearHandoff]);

  const handleSendMessage = useCallback(
    async (
      e: React.FormEvent<HTMLFormElement>,
      attachments?: Array<{ url: string }>,
    ) => {
      e.preventDefault();
      if (!message.trim() || isLoading || !chatId) {
        return;
      }

      const userMessage = message.trim();
      setMessage("");
      setIsLoading(true);

      setChatHistory((prev) => [
        ...prev,
        { type: "user", content: userMessage },
      ]);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMessage,
            chatId: chatId,
            streaming: true,
            model: selectedModel,
            ...(attachments && attachments.length > 0 && { attachments }),
          }),
        });

        if (!response.ok) {
          let errorMessage =
            "Sorry, there was an error processing your message.";
          try {
            const errorData = await response.json();
            if (errorData.message) {
              errorMessage = errorData.message;
            } else if (response.status === 429) {
              errorMessage = "Rate limit exceeded. Please try again later.";
            }
          } catch {
            if (response.status === 429) {
              errorMessage = "Rate limit exceeded. Please try again later.";
            }
          }
          throw new Error(errorMessage);
        }

        if (!response.body) {
          throw new Error("No response body for streaming");
        }

        setIsStreaming(true);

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
          error instanceof Error ? error.message : "An error occurred.";
        setChatHistory((prev) => [
          ...prev,
          { type: "assistant", content: errorMessage },
        ]);
        setIsLoading(false);
      }
    },
    [message, isLoading, chatId, selectedModel],
  );

  const handleStreamingComplete = useCallback(
    async (finalContent: string) => {
      setIsStreaming(false);
      setIsLoading(false);

      try {
        const response = await fetch(`/api/chats/${chatId}`);
        if (response.ok) {
          const chatDetails = await response.json();
          const demoUrl = chatDetails?.demo;

          mutate(
            `/api/chats/${chatId}`,
            { ...chatDetails, demo: demoUrl },
            false,
          );
        }
      } catch (error) {
        console.error("Error fetching updated chat details:", error);
        mutate(`/api/chats/${chatId}`);
      }

      setChatHistory((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;
        if (lastIndex >= 0 && updated[lastIndex].isStreaming) {
          updated[lastIndex] = {
            ...updated[lastIndex],
            content: finalContent,
            isStreaming: false,
            stream: undefined,
          };
        }
        return updated;
      });
    },
    [chatId],
  );

  const handleChatData = useCallback(
    async (chatData: ChatData) => {
      if (chatData.id && !currentChat) {
        mutate(
          `/api/chats/${chatData.id}`,
          { id: chatData.id, url: chatData.url },
          false,
        );
      }
    },
    [currentChat],
  );

  return {
    message,
    setMessage,
    currentChat,
    isLoading,
    setIsLoading,
    isStreaming,
    chatHistory,
    isLoadingChat,
    selectedModel,
    setSelectedModel,
    handleSendMessage,
    handleStreamingComplete,
    handleChatData,
  };
}
