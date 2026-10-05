import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./SolutionsCta.module.css";

export type SolutionsCtaProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
};

export function SolutionsCta({
  locale,
  eyebrow,
  title,
  description,
  cta,
}: SolutionsCtaProps) {
  return (
    <section
      className={`section ${styles.section}`}
      aria-labelledby="solutions-cta-title"
    >
      <Reveal className={styles.bandWrap}>
        <div className={`container ${styles.band}`}>
          <div className={styles.copy}>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h2 id="solutions-cta-title" className={styles.title}>
              {title}
            </h2>
            <p className={styles.description}>{description}</p>
          </div>
          <div className={styles.action}>
            <ButtonLink
              href={localizedPath(locale, "/request-demo")}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {cta}
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
