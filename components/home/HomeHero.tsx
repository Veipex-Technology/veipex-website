"use client";

import { useEffect, useState, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./HomeHero.module.css";

export type HeroSlide = {
  eyebrow: string;
  title: string;
  description: string;
  badge: string;
};

export type HomeHeroProps = {
  locale: Locale;
  eyebrow: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineBody: string;
  ctaLabel: string;
  ctaHref: string;
  slides: HeroSlide[];
};

export function HomeHero({
  locale,
  eyebrow,
  headlinePrefix,
  headlineHighlight,
  headlineBody,
  ctaLabel,
  ctaHref,
  slides,
}: HomeHeroProps) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <section
      className={styles.hero}
      aria-labelledby="hero-headline"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        setIsPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current !== null) {
          const deltaX = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(deltaX) > 40) {
            const isRtl = locale === "ar";
            if (deltaX > 0) {
              isRtl ? nextSlide() : prevSlide();
            } else {
              isRtl ? prevSlide() : nextSlide();
            }
          }
        }
        touchStartX.current = null;
        setIsPaused(false);
      }}
    >
      <div className={styles.glow} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        {/* Left column: Main headline + positioning + primary CTA */}
        <div className={styles.headlineCol}>
          <Reveal>
            <span className="eyebrow">{eyebrow}</span>
          </Reveal>
          <Reveal delay={80}>
            <h1 id="hero-headline" className={styles.title}>
              {headlinePrefix}{" "}
              <span className="text-gradient">{headlineHighlight}</span>
            </h1>
          </Reveal>
          <Reveal delay={140}>
            <p className={styles.lead}>{headlineBody}</p>
          </Reveal>
          <Reveal delay={200} className={styles.ctaWrap}>
            <ButtonLink
              href={localizedPath(locale, ctaHref)}
              variant="primary"
              size="lg"
              icon="arrow"
            >
              {ctaLabel}
            </ButtonLink>
          </Reveal>
        </div>

        {/* Right column: Interactive Animated Swiper / Carousel card */}
        <Reveal delay={160} className={styles.carouselCol}>
          <div className={styles.swiperCard}>
            <div className={styles.cardHeader}>
              <span className={styles.badge}>{slides[current]?.badge}</span>
              <div className={styles.slideCounter}>
                <span>0{current + 1}</span>
                <span className={styles.counterDivider}>/</span>
                <span>0{slides.length}</span>
              </div>
            </div>

            <div className={styles.slideContent} key={current}>
              <span className={styles.slideEyebrow}>
                {slides[current]?.eyebrow}
              </span>
              <h2 className={styles.slideTitle}>{slides[current]?.title}</h2>
              <p className={styles.slideDescription}>
                {slides[current]?.description}
              </p>
            </div>

            <div className={styles.cardFooter}>
              {/* Dots navigation */}
              <div className={styles.dots} role="tablist" aria-label="Slides">
                {slides.map((slide, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === current}
                    aria-label={`Slide ${idx + 1}: ${slide.badge}`}
                    className={`${styles.dot} ${idx === current ? styles.activeDot : ""}`}
                    onClick={() => setCurrent(idx)}
                  />
                ))}
              </div>

              {/* Arrow controls */}
              <div className={styles.arrows}>
                <button
                  type="button"
                  className={styles.arrowBtn}
                  onClick={prevSlide}
                  aria-label="Previous slide"
                >
                  <Icon name="chevron" size={18} className={styles.prevIcon} />
                </button>
                <button
                  type="button"
                  className={styles.arrowBtn}
                  onClick={nextSlide}
                  aria-label="Next slide"
                >
                  <Icon name="chevron" size={18} />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
