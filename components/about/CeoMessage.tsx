"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Locale } from "@/lib/i18n/config";
import { CEO_MESSAGE } from "./ceo-message.config";
import styles from "./CeoMessage.module.css";

export const KEEP_PHOTO_ON_RIGHT_IN_RTL = false;

export type CeoMessageProps = {
  locale: Locale;
};

const isTodo = (value: string) => value.trim().toUpperCase() === "TODO";

export function CeoMessage({ locale }: CeoMessageProps) {
  const copy = CEO_MESSAGE[locale];
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(CEO_MESSAGE.image) && !imageFailed;
  const hasBadge = Boolean(copy.name || copy.title);
  const initials = !isTodo(copy.name)
    ? copy.name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>("[data-reveal]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((target) => target.setAttribute("data-revealed", ""));
      return;
    }

    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.setAttribute("data-revealed", ""));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const resetParallax = () => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    pointerRef.current = null;
    stageRef.current?.style.setProperty("transform", "translate3d(0, 0, 0)");
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1)),
      y: Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1)),
    };
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const pointer = pointerRef.current;
      if (!pointer || !stageRef.current) return;
      stageRef.current.style.transform = `translate3d(${pointer.x * 6}px, ${pointer.y * 6}px, 0)`;
    });
  };

  return (
    <section
      ref={rootRef}
      className={`section ${styles.root}`}
      data-photo-right={KEEP_PHOTO_ON_RIGHT_IN_RTL}
      aria-labelledby="about-ceo-message-title"
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.content}>
          <div className={styles.copy}>
            <span className={styles.chip} data-reveal style={{ "--delay": "0ms" } as CSSProperties}>
              {copy.eyebrow}
            </span>
            <span className={styles.quote} aria-hidden="true">“</span>
            <h2 id="about-ceo-message-title" className={styles.title} data-reveal style={{ "--delay": "100ms" } as CSSProperties}>
              {copy.heading}
            </h2>
            <div className={styles.paragraphs}>
              {copy.paragraphs.map((paragraph, index) => (
                <p
                  key={`${paragraph}-${index}`}
                  className={styles.paragraph}
                  data-reveal
                  style={{ "--delay": `${180 + index * 90}ms` } as CSSProperties}
                >
                  {paragraph}
                </p>
              ))}
            </div>
            {copy.name || copy.title ? (
              <div className={styles.signature} data-reveal style={{ "--delay": `${180 + copy.paragraphs.length * 90}ms` } as CSSProperties}>
                <span className={styles.accent} data-reveal="accent" aria-hidden="true" />
                {copy.name ? <span className={styles.name}>{copy.name}</span> : null}
                {copy.title ? <span className={styles.titleText}>{copy.title}</span> : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.photoColumn}>
          <div
            ref={stageRef}
            className={styles.photoStage}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetParallax}
            data-reveal
            style={{ "--delay": "120ms" } as CSSProperties}
          >
            <span className={styles.grid} aria-hidden="true" />
            <span className={styles.ring} aria-hidden="true" />
            <div className={styles.frame}>
              {hasImage ? (
                <Image
                  src={CEO_MESSAGE.image}
                  alt={copy.name}
                  fill
                  sizes="(max-width: 760px) 80vw, 40vw"
                  className={styles.image}
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <span className={styles.placeholder} aria-hidden="true">
                  {initials ? (
                    <span className={styles.initials}>{initials}</span>
                  ) : (
                    <span className={styles.bust} />
                  )}
                  <span className={styles.placeholderLabel}>
                    {locale === "ar" ? "الصورة قريباً" : "Photo coming soon"}
                  </span>
                </span>
              )}
            </div>
            {hasBadge ? (
              <span className={styles.badge}>
                <span className={styles.badgeDot} aria-hidden="true" />
                <span className={styles.badgeText}>
                  {copy.name ? <span className={styles.badgeName}>{copy.name}</span> : null}
                  {copy.title ? <span className={styles.badgeTitle}>{copy.title}</span> : null}
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
