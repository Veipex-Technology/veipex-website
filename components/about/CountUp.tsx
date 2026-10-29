"use client";

import { useEffect, useRef } from "react";
import styles from "./AboutQuoteAchievements.module.css";

const DURATION = 1800;
const USE_ARABIC_INDIC_DIGITS = false;

type ParsedValue = {
  prefix: string;
  value: number;
  fractionDigits: number;
  suffix: string;
};

type CountUpProps = {
  displayValue: string;
  label: string;
  delay?: number;
};

function parseDisplayValue(displayValue: string): ParsedValue {
  const match = displayValue.match(/^([^0-9]*)([\d,]+(?:\.\d+)?)(.*)$/);

  if (!match) {
    throw new Error(`CountUp received an invalid display value: "${displayValue}"`);
  }

  const [, prefix, numericValue, suffix] = match;
  const normalizedValue = numericValue.replaceAll(",", "");
  const decimalPart = normalizedValue.split(".")[1] ?? "";

  return {
    prefix,
    value: Number(normalizedValue),
    fractionDigits: decimalPart.length,
    suffix,
  };
}

function formatValue(
  value: number,
  parsed: ParsedValue,
  locale: string,
): string {
  const formatter = new Intl.NumberFormat(locale, {
    useGrouping: true,
    minimumFractionDigits: parsed.fractionDigits,
    maximumFractionDigits: parsed.fractionDigits,
  });

  return `${parsed.prefix}${formatter.format(value)}${parsed.suffix}`;
}

export function CountUp({ displayValue, label, delay = 0 }: CountUpProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const animatedValueRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const animatedValue = animatedValueRef.current;
    if (!root || !animatedValue) return;

    const parsed = parseDisplayValue(displayValue);
    const locale =
      USE_ARABIC_INDIC_DIGITS &&
      document.documentElement.lang.toLowerCase().startsWith("ar")
        ? "ar-EG"
        : "en-US";
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frameId: number | undefined;
    let hasStarted = false;

    const finish = (withEffect = true) => {
      animatedValue.textContent = formatValue(parsed.value, parsed, locale);
      if (withEffect) root.classList.add(styles.complete);
    };

    const start = () => {
      if (hasStarted) return;
      hasStarted = true;

      if (reduceMotion) {
        finish(false);
        return;
      }

      const startTime = performance.now() + delay;
      const tick = (now: number) => {
        if (now < startTime) {
          frameId = requestAnimationFrame(tick);
          return;
        }

        const progress = Math.min((now - startTime) / DURATION, 1);
        const eased = 1 - 2 ** (-10 * progress);
        const currentValue =
          progress === 1
            ? parsed.value
            : parsed.fractionDigits === 0
              ? Math.floor(parsed.value * eased)
              : parsed.value * eased;

        animatedValue.textContent = formatValue(currentValue, parsed, locale);

        if (progress < 1) {
          frameId = requestAnimationFrame(tick);
        } else {
          finish();
        }
      };

      frameId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(root);
          start();
      },
      { threshold: 0.4 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      if (frameId !== undefined) cancelAnimationFrame(frameId);
    };
  }, [delay, displayValue]);

  return (
    <div ref={rootRef} className={styles.stat}>
      <div className={styles.valueWrap} dir="ltr">
        <span className={styles.valueGhost} aria-hidden="true">
          {displayValue}
        </span>
        <span
          ref={animatedValueRef}
          className={styles.value}
          aria-hidden="true"
        >
          {displayValue}
        </span>
      </div>
      <span className="sr-only">
        {displayValue} {label}
      </span>
      <span className={styles.accent} aria-hidden="true" />
      <span className={styles.label} aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
