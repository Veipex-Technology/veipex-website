import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./AboutCtaBand.module.css";

export type AboutCtaBandProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  bookDemoLabel: string;
  contactUsLabel: string;
};

export function AboutCtaBand({
  locale,
  eyebrow,
  title,
  description,
  bookDemoLabel,
  contactUsLabel,
}: AboutCtaBandProps) {
  return (
    <section
      className={`section ${styles.section}`}
      aria-labelledby="about-cta-title"
    >
      <div className="container">
        <Reveal className={styles.band}>
          <div className={styles.copy}>
            <span className={styles.eyebrow}>{eyebrow}</span>
            <h2 id="about-cta-title" className={styles.title}>
              {title}
            </h2>
            <p className={styles.description}>{description}</p>
          </div>
          <div className={styles.actions}>
            <ButtonLink
              href={localizedPath(locale, "/request-demo")}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {bookDemoLabel}
            </ButtonLink>
            <ButtonLink
              href={localizedPath(locale, "/contact-us")}
              variant="ghost"
              size="lg"
            >
              {contactUsLabel}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
