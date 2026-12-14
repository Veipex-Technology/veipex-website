"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";

import styles from "./page.module.css";

type EventSlideshowProps = {
  images: string[];
  title: string;
  rtl?: boolean;
};

const DELAY = 5000;

export default function EventSlideshow({
  images,
  title,
  rtl = false,
}: EventSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const thumbs = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const total = images.length;
  const current = index < total ? index : 0;

  const go = (next: number) => setIndex((next + total) % total);

  // Autoplay, turned off for users who prefer reduced motion
  useEffect(() => {
    if (!playing || hovered || focused || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setTimeout(
      () => setIndex((current + 1) % total),
      DELAY,
    );
    return () => window.clearTimeout(timer);
  }, [current, playing, hovered, focused, total]);

  // Keep the active thumbnail visible without scrolling the page
  useEffect(() => {
    const strip = thumbs.current;
    const active = strip?.children[current];
    if (!strip || !active) return;

    const a = active.getBoundingClientRect();
    const s = strip.getBoundingClientRect();
    strip.scrollBy({
      left: a.left + a.width / 2 - (s.left + s.width / 2),
      behavior: "smooth",
    });
  }, [current]);

  if (total === 0) return null;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const forward = (e.key === "ArrowRight") !== rtl;
    go(current + (forward ? 1 : -1));
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const distance = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(distance) < 40) return;
    const forward = distance < 0 !== rtl;
    go(current + (forward ? 1 : -1));
  };

  return (
    <div
      className={styles.slideshow}
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div
        className={styles.stage}
        tabIndex={0}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={onTouchEnd}
      >
        {images.map((image, i) => (
          <Image
            key={`${image}-${i}`}
            src={image}
            alt={`${title} - ${i + 1}`}
            fill
            unoptimized
            priority={i === 0}
            aria-hidden={i !== current}
            className={`${styles.slide} ${i === current ? styles.slideActive : ""}`}
          />
        ))}

        {total > 1 && (
          <div className={styles.controls}>
            <span className={styles.counter}>
              {current + 1} / {total}
            </span>

            <div className={styles.buttons}>
              <button
                type="button"
                onClick={() => setPlaying(!playing)}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              >
                {playing ? "❚❚" : "▶"}
              </button>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => go(current - 1)}
                aria-label="Previous image"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => go(current + 1)}
                aria-label="Next image"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {total > 1 && (
        <div className={styles.thumbs} ref={thumbs}>
          {images.map((image, i) => (
            <button
              key={`${image}-${i}`}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === current}
              className={styles.thumb}
            >
              <Image src={image} alt="" fill unoptimized />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
