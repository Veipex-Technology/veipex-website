import type { QuoteAchievementsData } from "@/lib/data/about";
import { CountUp } from "./CountUp";
import styles from "./AboutQuoteAchievements.module.css";

export const SHOW_HEADING = true;

export type AboutQuoteAchievementsProps = {
  eyebrow: string;
  title: string;
  data: QuoteAchievementsData;
};

export function AboutQuoteAchievements({
  eyebrow,
  title,
  data,
}: AboutQuoteAchievementsProps) {
  const headingId = "about-achievements-title";

  return (
    <section
      className={`section ${styles.section}`}
      aria-labelledby={SHOW_HEADING ? headingId : undefined}
    >
      <div className="container">
        {SHOW_HEADING ? (
          <header className={styles.heading}>
            <span className="eyebrow">{eyebrow}</span>
            <h2 id={headingId}>{title}</h2>
          </header>
        ) : null}

        <div className={styles.band}>
          <ul className={styles.statsGrid}>
            {data.stats.map((stat, idx) => {
              const displayValue = `${stat.prefix ?? ""}${stat.value.toLocaleString(
                "en-US",
              )}${stat.suffix ?? ""}`;

              return (
                <li key={`${stat.label}-${idx}`} className={styles.statBox}>
                  <CountUp
                    displayValue={displayValue}
                    label={stat.label}
                    delay={idx * 120}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
