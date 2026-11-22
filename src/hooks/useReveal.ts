"use client";

import { useEffect, useRef, type RefObject } from "react";

export function useReveal<T extends HTMLElement>(
  resetKey?: string,
): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    element.dataset.reveal = "hidden";

    if (!("IntersectionObserver" in window)) {
      element.dataset.reveal = "shown";
      return;
    }

    let firstFrame = 0;
    let secondFrame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        firstFrame = requestAnimationFrame(() => {
          secondFrame = requestAnimationFrame(() => {
            element.dataset.reveal = "shown";
            observer.disconnect();
          });
        });
      },
      { threshold: 0.2 },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [resetKey]);

  return ref;
}
