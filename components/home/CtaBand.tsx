import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { HomeContent } from "@/lib/content/types";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./CtaBand.module.css";

export function CtaBand({
  locale,
  cta,
}: {
  locale: Locale;
  cta: HomeContent["cta"];
}) {
  return (
    <section className="section" aria-labelledby="cta-title">
      <div className="container">
        <Reveal className={styles.band}>
          <div className={styles.copy}>
            <h2 id="cta-title" className={styles.title}>
              {cta.title}
            </h2>
            <p className={styles.description}>{cta.description}</p>
          </div>
          <div className={styles.actions}>
            <ButtonLink
              href={localizedPath(locale, cta.primary.href)}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {cta.primary.label}
            </ButtonLink>
            <ButtonLink
              href={localizedPath(locale, cta.secondary.href)}
              variant="ghost"
              size="lg"
            >
              {cta.secondary.label}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
