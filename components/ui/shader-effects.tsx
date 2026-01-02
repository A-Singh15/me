"use client";

import { LiquidMetal, PulsingBorder } from "@paper-design/shaders-react";
import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

// ==========================================
// PULSING BORDER SHADER COMPONENT
// ==========================================
export interface PulsingBorderWrapperProps {
  children?: ReactNode;
  className?: string;
  isActive?: boolean;
  colorScheme?: "orange" | "blue" | "purple" | "green" | "cyan";
  intensity?: number;
  speed?: number;
  style?: CSSProperties;
}

const colorSchemes = {
  orange: [
    "hsl(29, 70%, 37%)",
    "hsl(32, 100%, 83%)",
    "hsl(4, 32%, 30%)",
    "hsl(25, 60%, 50%)",
    "hsl(0, 100%, 10%)",
  ],
  blue: [
    "hsl(210, 70%, 37%)",
    "hsl(200, 100%, 83%)",
    "hsl(220, 32%, 30%)",
    "hsl(215, 60%, 50%)",
    "hsl(230, 100%, 10%)",
  ],
  purple: [
    "hsl(270, 70%, 37%)",
    "hsl(280, 100%, 83%)",
    "hsl(260, 32%, 30%)",
    "hsl(275, 60%, 50%)",
    "hsl(290, 100%, 10%)",
  ],
  green: [
    "hsl(140, 70%, 27%)",
    "hsl(120, 100%, 83%)",
    "hsl(160, 32%, 30%)",
    "hsl(130, 60%, 40%)",
    "hsl(150, 100%, 10%)",
  ],
  cyan: [
    "hsl(180, 70%, 37%)",
    "hsl(190, 100%, 83%)",
    "hsl(170, 32%, 30%)",
    "hsl(185, 60%, 50%)",
    "hsl(200, 100%, 10%)",
  ],
};

export function PulsingBorderWrapper({
  children,
  className,
  isActive = false,
  colorScheme = "cyan",
  intensity = 0.3,
  speed = 1,
  style,
}: PulsingBorderWrapperProps) {
  return (
    <div className={cn("relative", className)} style={style}>
      <motion.div
        className="pointer-events-none absolute z-0 flex h-full w-full items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      >
        <PulsingBorder
          style={{ height: "146.5%", minWidth: "143%" }}
          colorBack="rgba(0,0,0,0)"
          roundness={0.18}
          thickness={0}
          softness={0}
          intensity={intensity}
          bloom={2}
          spots={2}
          spotSize={0.25}
          pulse={0}
          smoke={0.35}
          smokeSize={0.4}
          scale={0.7}
          rotation={0}
          offsetX={0}
          offsetY={0}
          speed={speed}
          colors={colorSchemes[colorScheme]}
        />
      </motion.div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// ==========================================
// SHADER ORB (LIQUID METAL) COMPONENT
// ==========================================
export interface ShaderOrbProps {
  size?: number;
  className?: string;
  colorTint?: string;
  isAnimating?: boolean;
  blur?: number;
  showGlassOverlay?: boolean;
}

export function ShaderOrb({
  size = 80,
  className,
  colorTint = "hsl(180, 77%, 49%)",
  isAnimating = true,
  blur = 14,
  showGlassOverlay = true,
}: ShaderOrbProps) {
  return (
    <div
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {showGlassOverlay && (
        <div
          className="absolute z-10 rounded-full bg-white/5 backdrop-blur-[3px]"
          style={{ width: size * 0.55, height: size * 0.55 }}
        >
          {/* Glass sparkles */}
          <div className="absolute top-4 left-4 h-[2px] w-[2px] rounded-full bg-white blur-[1px]" />
          <div className="absolute top-3 left-7 h-[2px] w-[2px] rounded-full bg-white blur-[0.8px]" />
          <div className="absolute top-8 left-2 h-[2px] w-[2px] rounded-full bg-white blur-[1px]" />
          <div className="absolute top-5 left-9 h-[2px] w-[2px] rounded-full bg-white blur-[0.8px]" />
          <div className="absolute top-7 left-7 h-[2px] w-[2px] rounded-full bg-white blur-[1px]" />
        </div>
      )}
      {/* Blur glow layer */}
      <LiquidMetal
        style={{
          height: size,
          width: size,
          filter: `blur(${blur}px)`,
          position: "absolute",
        }}
        colorBack="hsla(0, 0%, 0%, 0)"
        colorTint={colorTint}
        repetition={4}
        softness={0.5}
        shiftRed={0.3}
        shiftBlue={0.3}
        distortion={0.1}
        contour={1}
        shape="circle"
        offsetX={0}
        offsetY={0}
        scale={0.58}
        rotation={50}
        speed={isAnimating ? 5 : 0}
      />
      {/* Main orb layer */}
      <LiquidMetal
        style={{ height: size, width: size }}
        colorBack="hsla(0, 0%, 0%, 0)"
        colorTint={colorTint}
        repetition={4}
        softness={0.5}
        shiftRed={0.3}
        shiftBlue={0.3}
        distortion={0.1}
        contour={1}
        shape="circle"
        offsetX={0}
        offsetY={0}
        scale={0.58}
        rotation={50}
        speed={isAnimating ? 5 : 0}
      />
    </div>
  );
}

// ==========================================
// PAGE BACKGROUND SHADER
// ==========================================
export interface ShaderBackgroundProps {
  colorScheme?: "orange" | "blue" | "purple" | "green" | "cyan";
  intensity?: number;
  className?: string;
}

export function ShaderBackground({
  colorScheme = "cyan",
  intensity = 0.4,
  className,
}: ShaderBackgroundProps) {
  return (
    <div className={cn("pointer-events-none fixed inset-0 z-0", className)}>
      <PulsingBorder
        style={{ width: "100%", height: "100%" }}
        colorBack="rgba(0,0,0,0)"
        roundness={0}
        thickness={0}
        softness={0}
        intensity={intensity}
        bloom={3}
        spots={3}
        spotSize={0.3}
        pulse={0.2}
        smoke={0.4}
        smokeSize={0.5}
        scale={1}
        rotation={0}
        offsetX={0}
        offsetY={0}
        speed={0.5}
        colors={colorSchemes[colorScheme]}
      />
    </div>
  );
}

// ==========================================
// ANIMATED BOUNCING DOTS LOADER
// ==========================================
export interface BouncingDotsLoaderProps {
  className?: string;
  dotSize?: number;
  color?: string;
}

export function BouncingDotsLoader({
  className,
  dotSize = 8,
  color = "currentColor",
}: BouncingDotsLoaderProps) {
  return (
    <div className={cn("flex gap-1", className)}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className="rounded-full"
          style={{
            width: dotSize,
            height: dotSize,
            backgroundColor: color,
            opacity: 0.6,
          }}
          animate={{
            y: [0, -dotSize, 0],
          }}
          transition={{
            duration: 0.6,
            repeat: Number.POSITIVE_INFINITY,
            delay: index * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ==========================================
// ANIMATED STREAMING PROGRESS BAR
// ==========================================
export interface StreamingProgressProps {
  isStreaming?: boolean;
  className?: string;
  colors?: { from: string; via: string; to: string };
}

export function StreamingProgress({
  isStreaming = false,
  className,
  colors = { from: "from-cyan-400", via: "via-cyan-500", to: "to-cyan-600" },
}: StreamingProgressProps) {
  return (
    <AnimatePresence>
      {isStreaming && (
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: "100%" }}
          exit={{ opacity: 0 }}
          className={cn(
            "relative h-1 overflow-hidden rounded-full bg-gray-800/50",
            className,
          )}
        >
          {/* Scanning light effect */}
          <motion.div
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 1.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
            className={cn(
              "absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent",
            )}
            style={{ width: "50%" }}
          />
          {/* Pulsing fill */}
          <motion.div
            animate={{
              width: ["0%", "100%", "0%"],
            }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className={cn(
              "h-full bg-gradient-to-r",
              colors.from,
              colors.via,
              colors.to,
            )}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// FOCUS ANIMATED CONTAINER
// ==========================================
export interface FocusAnimatedContainerProps {
  isFocused?: boolean;
  children?: ReactNode;
  blurAmount?: number;
  fadeAmount?: number;
  yOffset?: number;
  className?: string;
}

export function FocusAnimatedContainer({
  isFocused = false,
  children,
  blurAmount = 4,
  fadeAmount = 0.3,
  yOffset = 50,
  className,
}: FocusAnimatedContainerProps) {
  return (
    <motion.div
      animate={{
        y: isFocused ? yOffset : 0,
        opacity: isFocused ? fadeAmount : 1,
        filter: isFocused ? `blur(${blurAmount}px)` : "blur(0px)",
      }}
      transition={{
        duration: 0.5,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ==========================================
// ANIMATED GRADIENT TEXT
// ==========================================
export interface GradientTextProps {
  children: ReactNode;
  className?: string;
  gradient?: string;
  animate?: boolean;
}

export function GradientText({
  children,
  className,
  gradient = "from-cyan-400 via-cyan-500 to-blue-600",
  animate = false,
}: GradientTextProps) {
  const baseClasses = cn(
    "bg-gradient-to-r bg-clip-text text-transparent",
    gradient,
    className,
  );

  if (animate) {
    return (
      <motion.span
        className={baseClasses}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {children}
      </motion.span>
    );
  }

  return <span className={baseClasses}>{children}</span>;
}
