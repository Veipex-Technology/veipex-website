import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./DemoBanner.module.css";

export type DemoBannerProps = {
  locale: Locale;
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
};

export function DemoBanner({
  locale,
  title,
  description,
  ctaText,
  ctaHref,
}: DemoBannerProps) {
  return (
    <Reveal delay={160} className={styles.banner}>
      <div className={styles.text}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
      </div>
      <div className={styles.action}>
        <ButtonLink
          href={localizedPath(locale, ctaHref)}
          variant="primary"
          size="lg"
          icon="arrow"
        >
          {ctaText}
        </ButtonLink>
      </div>
    </Reveal>
  );
}
