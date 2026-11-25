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
  // const [current, setCurrent] = useState(0);
  // const [isSwiperReady, setIsSwiperReady] = useState(false);
  // const swiperRef = useRef<SwiperInstance | null>(null);

  return (
    <section className={styles.hero} aria-labelledby="hero-headline">
      <div
        className={`${styles.heroVideoFrame} ${
          locale === "ar" ? styles.heroVideoFrameRtl : ""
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
      <div
        className={`${styles.heroOverlay} ${
          locale === "ar" ? styles.heroOverlayRtl : ""
        }`}
        aria-hidden="true"
      />
      <div className={styles.glow} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        {/* Left column: Main headline + positioning + primary CTA */}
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

        {/* Right column: Interactive Animated Swiper / Carousel card */}
        <div className={styles.carouselCol}>
          <div className={styles.carouselShell}>
            {/* <Swiper
              className={styles.swiper}
              modules={[Autoplay, EffectCube]}
              effect="cube"
              grabCursor
              loop={slides.length > 1}
              dir={locale === "ar" ? "rtl" : "ltr"}
              autoplay={
                slides.length > 1
                  ? {
                      delay: 6000,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }
                  : false
              }
              cubeEffect={{
                shadow: true,
                slideShadows: true,
                shadowOffset: 20,
                shadowScale: 0.94,
              }}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
                setIsSwiperReady(true);
              }}
              onSlideChange={(swiper) => setCurrent(swiper.realIndex)}
              aria-live="polite"
            >
              {slides.map((slide) => (
                <SwiperSlide key={slide.badge} className={styles.swiperSlide}>
                  <div className={styles.swiperCard}>
                    <div className={styles.cardHeader}>
                      <span className={styles.badge}>{slide.badge}</span>
                      <div className={styles.slideCounter}>
                        <span>0{slides.indexOf(slide) + 1}</span>
                        <span className={styles.counterDivider}>/</span>
                        <span>0{slides.length}</span>
                      </div>
                    </div>
                    <div className={styles.slideContent}>
                      <span className={styles.slideEyebrow}>
                        {slide.eyebrow}
                      </span>
                      <h2 className={styles.slideTitle}>{slide.title}</h2>
                      <p className={styles.slideDescription}>
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper> */}

            {/* <div className={styles.cardFooter}>
              Dots navigation
              <div className={styles.dots} role="tablist" aria-label="Slides">
                {slides.map((slide, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === current}
                    aria-label={`Slide ${idx + 1}: ${slide.badge}`}
                    className={`${styles.dot} ${idx === current ? styles.activeDot : ""}`}
                    onClick={() => swiperRef.current?.slideToLoop(idx)}
                  />
                ))}
              </div>

              Arrow controls
              <div className={styles.arrows}>
                <button
                  type="button"
                  className={styles.arrowBtn}
                  onClick={() => swiperRef.current?.slidePrev()}
                  aria-label="Previous slide"
                >
                  <Icon name="chevron" size={18} className={styles.prevIcon} />
                </button>
                <button
                  type="button"
                  className={styles.arrowBtn}
                  onClick={() => swiperRef.current?.slideNext()}
                  aria-label="Next slide"
                >
                  <Icon name="chevron" size={18} />
                </button>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
}
