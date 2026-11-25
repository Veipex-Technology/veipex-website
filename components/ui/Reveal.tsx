"use client";

import { motion, useReducedMotion } from "framer-motion";
import { type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  duration?: number;
  once?: boolean;
  className?: string;
  id?: string;
  offsetY?: number;
  initialScale?: number;
  viewportAmount?: number;
};

/** Fades and slides children in once when they enter the viewport. */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  duration = 0.9,
  once = true,
  className,
  id,
  offsetY = 34,
  initialScale = 1,
  viewportAmount = 0.1,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion.create(Tag);

  // Previous default motion: initial y=34 and whileInView y=0 without scale.
  return (
    <MotionTag
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y: offsetY, scale: initialScale }
      }
      whileInView={
        shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }
      }
      id={id}
      viewport={{ once, amount: viewportAmount, margin: "0px 0px -10% 0px" }}
      transition={{
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}
