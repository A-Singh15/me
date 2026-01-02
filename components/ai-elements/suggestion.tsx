"use client";

import { motion } from "framer-motion";
import { SparklesIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Children, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export type SuggestionsProps = ComponentProps<typeof ScrollArea>;

export const Suggestions = ({
  className,
  children,
  ...props
}: SuggestionsProps) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const checkScrollability = useCallback(() => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      "[data-radix-scroll-area-viewport]",
    ) as HTMLElement;
    if (!scrollArea) {
      return;
    }

    const { scrollLeft, scrollWidth, clientWidth } = scrollArea;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1); // -1 for rounding
  }, []);

  useEffect(() => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      "[data-radix-scroll-area-viewport]",
    ) as HTMLElement;
    if (!scrollArea) {
      return;
    }

    // Check initial state
    checkScrollability();

    // Add scroll listener
    scrollArea.addEventListener("scroll", checkScrollability);

    // Add resize observer to handle container size changes
    const resizeObserver = new ResizeObserver(checkScrollability);
    resizeObserver.observe(scrollArea);

    return () => {
      scrollArea.removeEventListener("scroll", checkScrollability);
      resizeObserver.disconnect();
    };
  }, [checkScrollability]);

  // Wrap children with staggered animation
  const animatedChildren = Children.map(children, (child, index) => (
    <motion.div
      key={index}
      initial={mounted ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.05,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      suppressHydrationWarning
    >
      {child}
    </motion.div>
  ));

  return (
    <div className="relative">
      {/* Left fade overlay */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute -top-px -left-px z-10 h-[calc(100%+1px)] w-12 bg-gradient-to-r from-gray-50 to-transparent dark:from-black" />
      )}

      {/* Right fade overlay */}
      {canScrollRight && (
        <div className="pointer-events-none absolute -top-px -right-px z-10 h-[calc(100%+1px)] w-12 bg-gradient-to-l from-gray-50 to-transparent dark:from-black" />
      )}

      <ScrollArea
        ref={scrollAreaRef}
        className="w-full overflow-x-auto whitespace-nowrap"
        {...props}
      >
        <div
          className={cn("flex w-max flex-nowrap items-center gap-2", className)}
        >
          {animatedChildren}
        </div>
        <ScrollBar className="hidden" orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};

export type SuggestionProps = Omit<ComponentProps<typeof Button>, "onClick"> & {
  suggestion: string;
  onClick?: (suggestion: string) => void;
  showIcon?: boolean;
};

export const Suggestion = ({
  suggestion,
  onClick,
  className,
  variant = "outline",
  size = "sm",
  showIcon = true,
  children,
  ...props
}: SuggestionProps) => {
  const handleClick = () => {
    onClick?.(suggestion);
  };

  return (
    <motion.div
      whileHover={{
        scale: 1.05,
        boxShadow: "0 4px 20px oklch(0.7 0.15 200 / 15%)",
      }}
      whileTap={{ scale: 0.95 }}
    >
      <Button
        className={cn(
          "cursor-pointer gap-1.5 rounded-full px-4",
          "transition-colors duration-200",
          "hover:border-cyan-500/50 hover:bg-cyan-500/10",
          "dark:hover:border-cyan-500/30 dark:hover:bg-cyan-500/10",
          className,
        )}
        onClick={handleClick}
        size={size}
        type="button"
        variant={variant}
        {...props}
      >
        {showIcon && <SparklesIcon className="size-3.5 text-cyan-500" />}
        {children || suggestion}
      </Button>
    </motion.div>
  );
};
