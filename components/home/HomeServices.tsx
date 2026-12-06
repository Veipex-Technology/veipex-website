"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { ServiceCard } from "@/lib/content/types";
import styles from "./HomeServices.module.css";

export type HomeServicesProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  learnMoreLabel: string;
  services: ServiceCard[];
  // Kept so page.tsx can still pass them; used only if DemoBanner is re-enabled.
  demoTitle?: string;
  demoDescription?: string;
  demoCtaText?: string;
  demoCtaHref?: string;
};

export function HomeServices({
  locale,
  eyebrow,
  title,
  description,
  learnMoreLabel,
  services,
}: HomeServicesProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const isRtl = locale === "ar";

  return (
    <section className="section" aria-labelledby="home-services-title">
      <div className="container">
        <SectionHeading
          id="home-services-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.carouselViewport}>
          <Swiper
            key={locale}
            className={styles.swiper}
            dir={isRtl ? "rtl" : "ltr"}
            grabCursor
            rewind
            spaceBetween={24}
            slidesPerView={1.15}
            breakpoints={{
              640: { slidesPerView: 2 },
              960: { slidesPerView: 3 },
              1280: { slidesPerView: 4 },
            }}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            aria-label={title}
          >
            {services.map((service) => (
              <SwiperSlide key={service.slug} className={styles.slide}>
                <Card
                  title={service.title}
                  description={service.description}
                  icon={service.icon}
                  image={service.image}
                  href={localizedPath(locale, service.href)}
                  learnMoreLabel={learnMoreLabel}
                  disableReveal
                  className={styles.serviceCard}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowPrev}`}
            onClick={() => swiperRef.current?.slidePrev()}
            disabled={services.length <= 1}
            aria-label={isRtl ? "الخدمات السابقة" : "Previous services"}
          >
            <Icon name="chevron" size={18} className={styles.previousIcon} />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowNext}`}
            onClick={() => swiperRef.current?.slideNext()}
            disabled={services.length <= 1}
            aria-label={isRtl ? "الخدمات التالية" : "Next services"}
          >
            <Icon name="chevron" size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
