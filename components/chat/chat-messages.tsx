"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Conversation,
  ConversationContent,
} from "@/components/ai-elements/conversation";
import { Message } from "@/components/ai-elements/message";
import { MessageRenderer } from "@/components/message-renderer";
import { BouncingDotsLoader } from "@/components/ui/shader-effects";

interface ChatMessage {
  type: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  stream?: ReadableStream<Uint8Array> | null;
}

interface ChatMessagesProps {
  chatHistory: ChatMessage[];
  isLoading: boolean;
}

export function ChatMessages({ chatHistory, isLoading }: ChatMessagesProps) {
  if (chatHistory.length === 0) {
    return (
      <Conversation>
        <ConversationContent>
          <div />
        </ConversationContent>
      </Conversation>
    );
  }

  return (
    <Conversation>
      <ConversationContent>
        <AnimatePresence mode="popLayout">
          {chatHistory.map((msg, index) => (
            <motion.div
              key={`message-${index}-${msg.type}`}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{
                duration: 0.3,
                type: "spring",
                stiffness: 200,
                damping: 20,
              }}
            >
              <Message from={msg.type}>
                <MessageRenderer
                  content={msg.content}
                  role={msg.type}
                  messageId={`msg-${index}`}
                  isStreaming={msg.isStreaming}
                />
              </Message>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Enhanced loading indicator with bouncing dots */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex justify-start py-4"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-border bg-muted/50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/50">
                <BouncingDotsLoader dotSize={8} color="oklch(0.7 0.15 200)" />
                <span className="ml-1 text-muted-foreground text-sm">
                  Thinking...
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </ConversationContent>
    </Conversation>
  );
}
