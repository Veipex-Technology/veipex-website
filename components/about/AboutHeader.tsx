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
  highlights: string[];
};

export function AboutHeader({
  locale,
  eyebrow,
  title,
  description,
  bookDemoLabel,
  exploreSolutionsLabel,
  highlights,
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
        {/* <div className={styles.featureBar}>
          {highlights.map((highlight, index) => (
            <div key={highlight} className={styles.featureGroup}>
              {index > 0 ? (
                <div className={styles.featureDivider} aria-hidden="true" />
              ) : null}
              <div className={styles.featureItem}>
                <span className={styles.featureDot} />
                <span>{highlight}</span>
              </div>
            </div>
          ))}
        </div> */}
      </div>
    </section>
  );
}
