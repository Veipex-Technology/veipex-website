"use client";

// import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
// import type { Swiper as SwiperInstance } from "swiper/types";
import { Card } from "@/components/ui/Card";
// import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DemoBanner } from "@/components/ui/DemoBanner";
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
  demoTitle: string;
  demoDescription: string;
  demoCtaText: string;
  demoCtaHref: string;
};

export function HomeServices({
  locale,
  eyebrow,
  title,
  description,
  learnMoreLabel,
  services,
  demoTitle,
  demoDescription,
  demoCtaText,
  demoCtaHref,
}: HomeServicesProps) {
  // const swiperRef = useRef<SwiperInstance | null>(null);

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
            className={styles.swiper}
            grabCursor
            loop={services.length > 1}
            spaceBetween={24}
            slidesPerView={1.15}
            breakpoints={{
              640: { slidesPerView: 2 },
              960: { slidesPerView: 3 },
              1280: { slidesPerView: 4 },
            }}
            /* onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }} */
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
          {/* <button
            type="button"
            className={styles.arrow}
            onClick={() => swiperRef.current?.slidePrev()}
            disabled={services.length <= 1}
            aria-label="Previous services"
          >
            <Icon name="chevron" size={18} className={styles.previousIcon} />
          </button>
          <button
            type="button"
            className={styles.arrow}
            onClick={() => swiperRef.current?.slideNext()}
            disabled={services.length <= 1}
            aria-label="Next services"
          >
            <Icon name="chevron" size={18} />
          </button> */}
        </div>
        {/* 
        <DemoBanner
          locale={locale}
          title={demoTitle}
          description={demoDescription}
          ctaText={demoCtaText}
          ctaHref={demoCtaHref}
        /> */}
      </div>
    </section>
  );
}
