import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { StatCounter } from "@/components/ui/StatCounter";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./WhoWeAre.module.css";

export type WhoWeAreProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  p1: string;
  p2: string;
  cta: string;
  stats: { value: number; suffix?: string; label: string }[];
};

export function WhoWeAre({
  locale,
  eyebrow,
  title,
  p1,
  p2,
  cta,
  stats,
}: WhoWeAreProps) {
  return (
    <section className="section" aria-labelledby="who-we-are-title">
      <div className="container">
        <div className={styles.boxedCard}>
          <div className={styles.grid}>
            {/* Left/Start side: Narrative content */}
            <div className={styles.contentCol}>
              <Reveal>
                <span className="eyebrow">{eyebrow}</span>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="who-we-are-title" className={styles.title}>
                  {title}
                </h2>
              </Reveal>
              <Reveal delay={140}>
                <p className={styles.paragraph}>{p1}</p>
              </Reveal>
              <Reveal delay={200}>
                <p className={styles.paragraph}>{p2}</p>
              </Reveal>
              <Reveal delay={240} className={styles.ctaWrap}>
                <ButtonLink
                  href={localizedPath(locale, "/about-us")}
                  variant="primary"
                  icon="arrow"
                >
                  {cta}
                </ButtonLink>
              </Reveal>
            </div>

            {/* Right/End side: Modern photo/graphic showcase + live Stat counters */}
            <div className={styles.statsCol}>
              <div className={styles.statsGrid}>
                {stats.map((stat, idx) => (
                  <Reveal key={idx} delay={idx * 80} className={styles.statBox}>
                    <StatCounter
                      value={stat.value}
                      suffix={stat.suffix}
                      label={stat.label}
                    />
                  </Reveal>
                ))}
              </div>

              <div className={styles.badgeBanner}>
                <div className={styles.badgeDot} />
                <span>
                  Value-Added Distribution • Middle East & Regional Enterprise
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
