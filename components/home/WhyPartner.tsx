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

export type PartnerTier = {
  name?: string;
  threshold?: string;
  perks: string[];
  highlighted?: boolean;
};

export type WhyPartnerProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  vendorHeading: string;
  cta: string;
  reasons: WhyPartnerReason[];
  tiersHeading?: string;
  tierDetails?: string;
  tierNote?: string;
  tiers?: PartnerTier[];
};

const TIER_BADGE_SRC = "/images/padge.png";
const FIRST_TIER_BADGE_SRC = "/images/snoom%20padge.png";
const SECOND_TIER_BADGE_SRC = "/images/FORTINET.png";
const THIRD_TIER_BADGE_SRC = "/images/EMUDRAH.png";
const FOURTH_TIER_BADGE_SRC = "/images/3CX.png";
const FIFTH_TIER_BADGE_SRC = "/images/Hub%20staff.png";

export function WhyPartner({
  locale,
  eyebrow,
  title,
  description,
  vendorHeading,
  cta,
  reasons,
  tiersHeading,
  tierDetails,
  tierNote,
  tiers = [],
}: WhyPartnerProps) {
  const [failedLogos, setFailedLogos] = useState<Set<string>>(() => new Set());
  const [flipped, setFlipped] = useState<number | null>(null);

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

        {/* 1. Reasons */}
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

        {/* 2. Trusted Technologies & Partners */}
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
                    <img
                      src={logo.src}
                      alt={set === 1 ? "" : logo.name}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      onError={() => handleLogoError(logo.src)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3. Partnership tiers */}
        {tiers.length > 0 && (
          <div className={styles.tierPanel}>
            {tiersHeading && (
              <Reveal as="h3" className={styles.tiersHeading} delay={100}>
                {tiersHeading}
              </Reveal>
            )}

            <div className={styles.tierGrid}>
              {tiers.map((tier, idx) => {
                const isFlipped = flipped === idx;
                const cardClass = [
                  styles.flipCard,
                  tier.highlighted ? styles.flipCardHighlight : "",
                  isFlipped ? styles.isFlipped : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                const badgeSrc =
                  idx === 0
                    ? FIRST_TIER_BADGE_SRC
                    : idx === 1
                      ? SECOND_TIER_BADGE_SRC
                      : idx === 2
                        ? THIRD_TIER_BADGE_SRC
                        : idx === 3
                          ? FOURTH_TIER_BADGE_SRC
                          : idx === 4
                            ? FIFTH_TIER_BADGE_SRC
                            : TIER_BADGE_SRC;

                return (
                  <Reveal key={idx} delay={idx * 80} className={cardClass}>
                    <div
                      className={styles.flipInner}
                      tabIndex={0}
                      role="button"
                      aria-pressed={isFlipped}
                      onClick={() => setFlipped(isFlipped ? null : idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setFlipped(isFlipped ? null : idx);
                        }
                      }}
                    >
                      <div className={styles.flipFront}>
                        <div className={styles.tierBadgeWrap}>
                          <img
                            className={styles.tierBadge}
                            src={badgeSrc}
                            alt={tier.name ?? ""}
                            width={200}
                            height={200}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                          />
                        </div>
                        {tier.name && (
                          <strong className={styles.tierName}>
                            {tier.name}
                          </strong>
                        )}
                        {tier.threshold && (
                          <span className={styles.tierThreshold}>
                            {tier.threshold}
                          </span>
                        )}
                        {tierDetails && (
                          <span className={styles.tierDetails}>
                            {tierDetails}
                            <Icon name="arrow" size={16} />
                          </span>
                        )}
                      </div>

                      <div className={styles.flipBack}>
                        <ul className={styles.tierPerks}>
                          {tier.perks.map((perk) => (
                            <li key={perk}>{perk}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {tierNote && <p className={styles.tierNote}>{tierNote}</p>}
          </div>
        )}

        {/* 4. CTA */}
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
