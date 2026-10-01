import Image from "next/image";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { HomeContent } from "@/lib/content/types";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./Hero.module.css";

const floatingIcons: { icon: IconName; className: string }[] = [
  { icon: "shield", className: styles.chipA },
  { icon: "phone", className: styles.chipB },
  { icon: "chart", className: styles.chipC },
  { icon: "cart", className: styles.chipD },
];

export function Hero({
  locale,
  hero,
}: {
  locale: Locale;
  hero: HomeContent["hero"];
}) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.glow} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <Reveal>
            <span className="eyebrow">{hero.eyebrow}</span>
          </Reveal>
          <Reveal delay={80}>
            <h1 id="hero-title" className={styles.title}>
              {hero.title}{" "}
              <span className="text-gradient">{hero.highlight}</span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className={styles.lead}>{hero.description}</p>
          </Reveal>
          <Reveal delay={240} className={styles.ctas}>
            <ButtonLink
              href={localizedPath(locale, hero.primaryCta.href)}
              size="lg"
              icon="arrow"
            >
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink
              href={localizedPath(locale, hero.secondaryCta.href)}
              size="lg"
              variant="secondary"
            >
              {hero.secondaryCta.label}
            </ButtonLink>
          </Reveal>
        </div>

        <Reveal delay={200} className={styles.visual}>
          {hero.image ? (
            <Image
              src={hero.image}
              alt=""
              fill
              priority
              sizes="(max-width: 960px) 100vw, 50vw"
              className={styles.photo}
            />
          ) : (
            <div className={styles.illustration} aria-hidden="true">
              <div className={styles.orb} />
              <div className={styles.ring} />
              <div className={styles.ringInner} />
              <div className={styles.core}>
                <Icon name="sparkles" size={44} />
              </div>
              {floatingIcons.map(({ icon, className }) => (
                <span key={icon} className={`${styles.chip} ${className}`}>
                  <Icon name={icon} size={26} />
                </span>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
