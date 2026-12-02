"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import styles from "./BlogShowcase.module.css";

export type BlogSlide = {
  key: string;
  title: string;
  excerpt?: string | null;
  image?: string | null;
  href: string;
  badge?: string | null;
};

export function BlogSlider({
  slides,
  label,
  readMoreLabel,
  previousLabel,
  nextLabel,
}: {
  slides: BlogSlide[];
  label: string;
  readMoreLabel: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const count = slides.length;
  if (count === 0) return null;

  const slide = slides[index];
  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  return (
    <section
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className={`container ${styles.slider}`}>
        {count > 1 ? (
          <button
            type="button"
            className={styles.arrow}
            onClick={() => go(-1)}
            aria-label={previousLabel}
          >
            <svg
              className={styles.iconPrev}
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </button>
        ) : (
          <span />
        )}

        <article
          key={slide.key}
          className={styles.slide}
          aria-live="polite"
          aria-roledescription="slide"
          aria-label={`${index + 1} / ${count}`}
        >
          <Link href={slide.href} className={styles.slideMedia} tabIndex={-1}>
            {slide.image ? (
              <Image
                src={slide.image}
                alt=""
                fill
                unoptimized
                priority={index === 0}
                sizes="(max-width: 900px) 100vw, 600px"
                className={styles.cover}
              />
            ) : (
              <span className={styles.mediaFallback} aria-hidden="true" />
            )}
          </Link>

          <div className={styles.slideCopy}>
            {slide.badge ? (
              <span className={styles.badge}>{slide.badge}</span>
            ) : null}
            <h2 className={styles.slideTitle}>{slide.title}</h2>
            {slide.excerpt ? (
              <p className={styles.slideExcerpt}>{slide.excerpt}</p>
            ) : null}
            <ButtonLink href={slide.href} icon="arrow">
              {readMoreLabel}
            </ButtonLink>
            {count > 1 ? (
              <div className={styles.dots} aria-hidden="true">
                {slides.map((item, i) => (
                  <span
                    key={item.key}
                    className={`${styles.dot} ${i === index ? styles.dotActive : ""}`}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </article>

        {count > 1 ? (
          <button
            type="button"
            className={styles.arrow}
            onClick={() => go(1)}
            aria-label={nextLabel}
          >
            <svg
              className={styles.iconNext}
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </button>
        ) : (
          <span />
        )}
      </div>
    </section>
  );
}
