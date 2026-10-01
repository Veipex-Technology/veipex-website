"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./StatCounter.module.css";

type StatCounterProps = {
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
};

/** Counts up from 0 to `value` once it scrolls into view. Jumps straight to the value for reduced-motion users. */
export function StatCounter({
  value,
  label,
  prefix = "",
  suffix = "",
  duration = 1600,
  className,
}: StatCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - (1 - progress) ** 3;
          setDisplay(Math.round(value * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <div ref={ref} className={`${styles.stat} ${className ?? ""}`}>
      <p className={styles.value} aria-hidden="true">
        {prefix}
        {display.toLocaleString()}
        {suffix}
      </p>
      <p className="sr-only" role="status">
        {prefix}
        {value.toLocaleString()}
        {suffix} {label}
      </p>
      <p className={styles.label} aria-hidden="true">
        {label}
      </p>
    </div>
  );
}
