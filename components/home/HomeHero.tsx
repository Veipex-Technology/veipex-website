"use client";

// import { useRef, useState } from "react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Autoplay, EffectCube } from "swiper/modules";
// import type { Swiper as SwiperInstance } from "swiper/types";
import { ButtonLink } from "@/components/ui/Button";
// import { Icon } from "@/components/ui/Icon";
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
  // slides,
}: HomeHeroProps) {
  const isRtl = locale === "ar";

  return (
    <section className={styles.hero} aria-labelledby="hero-headline">
      <div className={styles.glow} aria-hidden="true" />

      <div className={`container ${styles.inner}`}>
        {/* Video: sized exactly to this content box */}
        <div
          className={`${styles.heroVideoFrame} ${
            isRtl ? styles.heroVideoFrameRtl : ""
          }`}
          aria-hidden="true"
        >
          <video
            className={styles.heroVideo}
            src="/hero%20sec.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        </div>

        {/* Dark fade behind the text */}
        <div
          className={`${styles.heroOverlay} ${
            isRtl ? styles.heroOverlayRtl : ""
          }`}
          aria-hidden="true"
        />

        {/* Left column: headline + lead + CTA */}
        <div className={styles.headlineCol}>
          <span className="eyebrow">{eyebrow}</span>
          <h1 id="hero-headline" className={styles.title}>
            {headlinePrefix}{" "}
            <span className="text-gradient">{headlineHighlight}</span>
          </h1>
          <p className={styles.lead}>{headlineBody}</p>
          <div className={styles.ctaWrap}>
            <ButtonLink
              href={localizedPath(locale, ctaHref)}
              variant="primary"
              size="lg"
              icon="arrow"
            >
              {ctaLabel}
            </ButtonLink>
          </div>
        </div>

        {/* Right column: kept empty so the globe shows here */}
        <div className={styles.carouselCol} aria-hidden="true" />
      </div>
    </section>
  );
}