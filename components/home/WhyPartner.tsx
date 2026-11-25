"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import { vendorLogos } from "@/lib/data/vendorLogos";
import styles from "./WhyPartner.module.css";

export type WhyPartnerReason = {
  icon: IconName;
  title: string;
  description: string;
};

export type WhyPartnerProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  vendorHeading: string;
  cta: string;
  reasons: WhyPartnerReason[];
};

export function WhyPartner({
  locale,
  eyebrow,
  title,
  description,
  vendorHeading,
  cta,
  reasons,
}: WhyPartnerProps) {
  const [failedLogos, setFailedLogos] = useState<Set<string>>(
    () => new Set(),
  );
  const availableVendorLogos = vendorLogos.filter(
    (logo) => logo.src && logo.src.trim() !== "" && !failedLogos.has(logo.src),
  );

  const handleLogoError = (src: string) => {
    setFailedLogos((current) => {
      if (current.has(src)) {
        return current;
      }

      const next = new Set(current);
      next.add(src);
      return next;
    });
  };

  return (
    <section className="section" aria-labelledby="why-partner-title">
      <div className="container">
        <SectionHeading
          id="why-partner-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.grid}>
          {reasons.map((reason, idx) => (
            <Reveal key={idx} delay={idx * 80} className={styles.reasonCard}>
              <div className={styles.iconCircle}>
                <Icon name={reason.icon} size={26} />
              </div>
              <h3 className={styles.reasonTitle}>{reason.title}</h3>
              <p className={styles.reasonDescription}>{reason.description}</p>
            </Reveal>
          ))}
        </div>

        <Reveal as="h3" className={styles.vendorHeading} delay={120}>
          {vendorHeading}
        </Reveal>

        <div className={styles.vendorCarousel} aria-label="Technology vendors">
          <div className={styles.vendorTrack}>
            {[0, 1].map((set) => (
              <div
                className={styles.vendorSet}
                key={set}
                aria-hidden={set === 1}
              >
                {availableVendorLogos.map((logo) => (
                  <div className={styles.vendorCard} key={`${set}-${logo.src}`}>
                    {/* Previous per-logo scale style is disabled after asset normalization. */}
                    <img
                      src={logo.src}
                      alt={logo.name}
                      width={180}
                      height={60}
                      loading="lazy"
                      onError={() => handleLogoError(logo.src)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className={styles.actionWrap}>
          <ButtonLink
            href={localizedPath(locale, "/partners")}
            variant="primary"
            size="lg"
            icon="arrow"
          >
            {cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
