import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./AboutHeader.module.css";

export type AboutHeaderProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  bookDemoLabel: string;
  exploreSolutionsLabel: string;
};

export function AboutHeader({
  locale,
  eyebrow,
  title,
  description,
  bookDemoLabel,
  exploreSolutionsLabel,
}: AboutHeaderProps) {
  return (
    <section className={styles.header} aria-labelledby="about-header-title">
      <div className={styles.glow} aria-hidden="true" />
      <div className="container">
        <div className={styles.content}>
          <Reveal>
            <span className="eyebrow">{eyebrow}</span>
          </Reveal>
          <Reveal delay={80}>
            <h1 id="about-header-title" className={styles.title}>
              {title}
            </h1>
          </Reveal>
          <Reveal delay={140}>
            <p className={styles.description}>{description}</p>
          </Reveal>
          <Reveal delay={200} className={styles.actions}>
            <ButtonLink
              href={localizedPath(locale, "/request-demo")}
              variant="primary"
              size="lg"
              icon="arrow"
            >
              {bookDemoLabel}
            </ButtonLink>
            <ButtonLink
              href={localizedPath(locale, "/products")}
              variant="secondary"
              size="lg"
            >
              {exploreSolutionsLabel}
            </ButtonLink>
          </Reveal>
        </div>

        {/* Feature Highlights bar */}
        <div className={styles.featureBar}>
          <div className={styles.featureItem}>
            <span className={styles.featureDot} />
            <span>Value-Added Distribution</span>
          </div>
          <div className={styles.featureDivider} aria-hidden="true" />
          <div className={styles.featureItem}>
            <span className={styles.featureDot} />
            <span>Middle East & Africa Hubs</span>
          </div>
          <div className={styles.featureDivider} aria-hidden="true" />
          <div className={styles.featureItem}>
            <span className={styles.featureDot} />
            <span>Certified Pre-Sales Architecture</span>
          </div>
          <div className={styles.featureDivider} aria-hidden="true" />
          <div className={styles.featureItem}>
            <span className={styles.featureDot} />
            <span>24/7 SLA-Backed Support</span>
          </div>
        </div>
      </div>
    </section>
  );
}
