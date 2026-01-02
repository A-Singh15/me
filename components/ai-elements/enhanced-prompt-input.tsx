"use client";

import type { ChatStatus } from "ai";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpIcon,
  Loader2Icon,
  SparklesIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import type {
  ComponentProps,
  HTMLAttributes,
  KeyboardEventHandler,
  ReactNode,
} from "react";
import { forwardRef, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  BouncingDotsLoader,
  PulsingBorderWrapper,
  ShaderOrb,
} from "@/components/ui/shader-effects";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// ==========================================
// ENHANCED PROMPT INPUT WITH SHADER EFFECTS
// ==========================================

export interface EnhancedPromptInputProps
  extends HTMLAttributes<HTMLFormElement> {
  onImageDrop?: (files: File[]) => void;
  isDragOver?: boolean;
  isFocused?: boolean;
  onFocusChange?: (focused: boolean) => void;
  enableShaders?: boolean;
  colorScheme?: "orange" | "blue" | "purple" | "green" | "cyan";
}

export const EnhancedPromptInput = forwardRef<
  HTMLFormElement,
  EnhancedPromptInputProps
>(
  (
    {
      className,
      onImageDrop,
      isDragOver,
      isFocused: controlledFocus,
      onFocusChange,
      enableShaders = true,
      colorScheme = "cyan",
      onDragOver,
      onDragLeave,
      onDrop,
      children,
      ...props
    },
    ref,
  ) => {
    const [internalFocus, setInternalFocus] = useState(false);
    const isFocused = controlledFocus ?? internalFocus;

    const handleDragOver = useCallback(
      (e: React.DragEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();
        onDragOver?.(e);
      },
      [onDragOver],
    );

    const handleDragLeave = useCallback(
      (e: React.DragEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();
        onDragLeave?.(e);
      },
      [onDragLeave],
    );

    const handleDrop = useCallback(
      (e: React.DragEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const files = Array.from(e.dataTransfer.files).filter((file) =>
          file.type.startsWith("image/"),
        );

        if (files.length > 0) {
          onImageDrop?.(files);
        }

        onDrop?.(e);
      },
      [onImageDrop, onDrop],
    );

    const handleFocus = () => {
      setInternalFocus(true);
      onFocusChange?.(true);
    };

    const handleBlur = () => {
      setInternalFocus(false);
      onFocusChange?.(false);
    };

    const formContent = (
      <motion.div
        className={cn(
          "relative w-full divide-y overflow-hidden rounded-2xl border shadow-lg transition-all",
          "bg-background dark:bg-zinc-900/90",
          isDragOver && "border-primary bg-primary/5",
          isFocused
            ? "border-cyan-500/50 dark:border-cyan-500/30"
            : "border-border dark:border-zinc-700",
          className,
        )}
        animate={{
          borderColor: isFocused
            ? "oklch(0.7 0.15 200 / 50%)"
            : "oklch(0.5 0 0 / 20%)",
        }}
        transition={{ duration: 0.3 }}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {children}
      </motion.div>
    );

    if (enableShaders) {
      return (
        <form
          ref={ref}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          {...props}
        >
          <PulsingBorderWrapper
            isActive={isFocused}
            colorScheme={colorScheme}
            className="w-full"
          >
            {formContent}
          </PulsingBorderWrapper>
        </form>
      );
    }

    return (
      <form
        ref={ref}
        className={cn(
          "w-full divide-y overflow-hidden rounded-2xl border bg-background shadow-lg transition-colors",
          isDragOver && "border-primary bg-primary/5",
          className,
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        {...props}
      >
        {children}
      </form>
    );
  },
);

EnhancedPromptInput.displayName = "EnhancedPromptInput";

// ==========================================
// ENHANCED TEXTAREA WITH ANIMATIONS
// ==========================================

export type EnhancedPromptInputTextareaProps = ComponentProps<
  typeof Textarea
> & {
  minHeight?: number;
  maxHeight?: number;
  onFocusChange?: (focused: boolean) => void;
};

export const EnhancedPromptInputTextarea = forwardRef<
  HTMLTextAreaElement,
  EnhancedPromptInputTextareaProps
>(
  (
    {
      onChange,
      className,
      placeholder = "What would you like to build?",
      minHeight = 48,
      maxHeight = 164,
      onFocus,
      onBlur,
      onFocusChange,
      ...props
    },
    ref,
  ) => {
    const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
      if (e.key === "Enter") {
        if (e.nativeEvent.isComposing) {
          return;
        }
        if (e.shiftKey) {
          return;
        }

        e.preventDefault();
        const form = e.currentTarget.form;
        if (form) {
          form.requestSubmit();
        }
      }
    };

    const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      onFocusChange?.(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      onFocusChange?.(false);
      onBlur?.(e);
    };

    return (
      <Textarea
        ref={ref}
        className={cn(
          "w-full resize-none rounded-none border-none p-4 shadow-none outline-none ring-0",
          "field-sizing-content max-h-[6lh] bg-transparent dark:bg-transparent",
          "text-base focus-visible:ring-0",
          "placeholder:text-muted-foreground/60",
          className,
        )}
        name="message"
        aria-label="Prompt input"
        onChange={(e) => {
          onChange?.(e);
        }}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        {...props}
      />
    );
  },
);

EnhancedPromptInputTextarea.displayName = "EnhancedPromptInputTextarea";

// ==========================================
// ENHANCED TOOLBAR
// ==========================================

export type EnhancedPromptInputToolbarProps = HTMLAttributes<HTMLDivElement>;

export const EnhancedPromptInputToolbar = ({
  className,
  ...props
}: EnhancedPromptInputToolbarProps) => (
  <div
    className={cn(
      "flex items-center justify-between bg-muted/30 p-2 dark:bg-zinc-800/50",
      className,
    )}
    {...props}
  />
);

// ==========================================
// ENHANCED SUBMIT BUTTON
// ==========================================

export type EnhancedPromptInputSubmitProps = ComponentProps<typeof Button> & {
  status?: ChatStatus;
  showShimmer?: boolean;
};

export const EnhancedPromptInputSubmit = ({
  className,
  variant = "default",
  size = "icon",
  status,
  showShimmer = true,
  children,
  disabled,
  ...props
}: EnhancedPromptInputSubmitProps) => {
  const isLoading = status === "submitted" || status === "streaming";

  let Icon = <ArrowUpIcon className="size-4" />;

  if (status === "submitted") {
    Icon = <Loader2Icon className="size-4 animate-spin" />;
  } else if (status === "streaming") {
    Icon = <SquareIcon className="size-4" />;
  } else if (status === "error") {
    Icon = <XIcon className="size-4" />;
  }

  return (
    <motion.div
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
    >
      <Button
        className={cn(
          "relative gap-1.5 overflow-hidden rounded-xl",
          "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500",
          "dark:from-cyan-600 dark:to-blue-700 dark:hover:from-cyan-500 dark:hover:to-blue-600",
          "text-white shadow-lg",
          "disabled:cursor-not-allowed disabled:opacity-50",
          isLoading && "animate-pulse",
          className,
        )}
        size={size}
        type="submit"
        variant={variant}
        disabled={disabled}
        aria-label={isLoading ? "Generating..." : "Send message"}
        {...props}
      >
        {showShimmer && !disabled && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: ["-100%", "100%"] }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        )}
        <span className="relative z-10">{children ?? Icon}</span>
      </Button>
    </motion.div>
  );
};

// ==========================================
// ANIMATED HERO SECTION
// ==========================================

export interface AnimatedHeroProps {
  title?: string;
  subtitle?: string;
  isFocused?: boolean;
  isStreaming?: boolean;
  showOrb?: boolean;
  className?: string;
}

export function AnimatedHero({
  title = "PrimetymeAI",
  subtitle = "Build amazing apps with AI",
  isFocused = false,
  isStreaming = false,
  showOrb = true,
  className,
}: AnimatedHeroProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <motion.div
      className={cn(
        "pointer-events-none flex flex-col items-center justify-center gap-4",
        className,
      )}
      initial={mounted ? { opacity: 1 } : false}
      animate={{
        opacity: isFocused || isStreaming ? 0.3 : 1,
        y: isFocused ? 30 : 0,
        filter: isFocused ? "blur(4px)" : "blur(0px)",
      }}
      transition={{
        duration: 0.5,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      suppressHydrationWarning
    >
      {showOrb && (
        <motion.div
          animate={{
            scale: isStreaming ? 0.8 : 1,
          }}
          transition={{ duration: 0.5 }}
        >
          <ShaderOrb
            size={100}
            colorTint="hsl(180, 77%, 49%)"
            isAnimating={!isFocused}
            blur={16}
          />
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {!isStreaming ? (
          <motion.div
            key="text"
            className="text-center"
            initial={mounted ? { opacity: 1 } : false}
            exit={{ opacity: 0, scale: 0.9 }}
            suppressHydrationWarning
          >
            <h1 className="animated-gradient-text mb-2 font-bold text-5xl md:text-6xl">
              {title}
            </h1>
            <p className="text-lg text-muted-foreground">{subtitle}</p>
          </motion.div>
        ) : (
          <motion.div
            key="progress"
            initial={mounted ? { opacity: 0, width: 0 } : false}
            animate={{ opacity: 1, width: 300 }}
            exit={{ opacity: 0 }}
            className="relative h-1.5 overflow-hidden rounded-full bg-gray-800/50"
            suppressHydrationWarning
          >
            <motion.div
              animate={{ x: ["-100%", "100%"] }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              style={{ width: "50%" }}
            />
            <motion.div
              animate={{ width: ["0%", "100%", "0%"] }}
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="h-full bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ==========================================
// STREAMING INDICATOR
// ==========================================

export interface StreamingIndicatorProps {
  isVisible?: boolean;
  className?: string;
}

export function StreamingIndicator({
  isVisible = false,
  className,
}: StreamingIndicatorProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={cn(
            "flex items-center gap-2 rounded-full px-4 py-2",
            "border border-zinc-700 bg-zinc-800/80 backdrop-blur-sm",
            className,
          )}
        >
          <BouncingDotsLoader dotSize={6} color="oklch(0.7 0.15 200)" />
          <span className="text-muted-foreground text-sm">Generating...</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// ANIMATED MESSAGE BUBBLE
// ==========================================

export interface AnimatedMessageBubbleProps {
  role: "user" | "assistant";
  children: ReactNode;
  isStreaming?: boolean;
  className?: string;
}

export function AnimatedMessageBubble({
  role,
  children,
  isStreaming = false,
  className,
}: AnimatedMessageBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.3,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      className={cn(
        "max-w-[85%] rounded-2xl px-4 py-3",
        role === "user"
          ? "self-end border border-cyan-500/30 bg-gradient-to-r from-cyan-500/20 to-blue-600/20"
          : "self-start border border-zinc-700 bg-zinc-800/50",
        isStreaming && "animate-pulse",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

// ==========================================
// ANIMATED SUGGESTION CHIP
// ==========================================

export interface AnimatedSuggestionProps {
  suggestion: string;
  onClick: () => void;
  delay?: number;
  className?: string;
}

export function AnimatedSuggestion({
  suggestion,
  onClick,
  delay = 0,
  className,
}: AnimatedSuggestionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <motion.button
      type="button"
      initial={mounted ? { opacity: 0, y: 20 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: delay * 0.05,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      whileHover={{
        scale: 1.05,
        boxShadow: "0 4px 20px oklch(0.7 0.15 200 / 20%)",
      }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm",
        "border border-border bg-muted/50 hover:bg-muted",
        "dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:bg-zinc-700/50",
        "cursor-pointer transition-colors",
        className,
      )}
      suppressHydrationWarning
    >
      <span className="flex items-center gap-1.5">
        <SparklesIcon className="size-3.5 text-cyan-500" />
        {suggestion}
      </span>
    </motion.button>
  );
}
