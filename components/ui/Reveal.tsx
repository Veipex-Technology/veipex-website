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
};

/** Fades and slides children in once when they enter the viewport. */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  duration = 0.9,
  once = true,
  className,
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion.create(Tag);

  return (
    <MotionTag
      initial={shouldReduceMotion ? false : { opacity: 0, y: 34 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.1, margin: "0px 0px -10% 0px" }}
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
