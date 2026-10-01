import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatCounter } from "@/components/ui/StatCounter";
import type { QuoteAchievementsData } from "@/lib/data/about";
import styles from "./AboutQuoteAchievements.module.css";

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
  return (
    <section className="section" aria-labelledby="about-achievements-title">
      <div className="container">
        <SectionHeading
          id="about-achievements-title"
          eyebrow={eyebrow}
          title={title}
        />

        <div className={styles.wrapper}>
          {/* Highlighted Executive Quote Block */}
          <Reveal className={styles.quoteCard}>
            <div className={styles.quoteMark} aria-hidden="true">
              “
            </div>
            <blockquote className={styles.quoteText}>
              <p>{data.quote}</p>
            </blockquote>
            <div className={styles.authorInfo}>
              <div className={styles.authorAvatar} aria-hidden="true">
                <span className={styles.avatarInitial}>V</span>
              </div>
              <div>
                <cite className={styles.authorName}>{data.author}</cite>
                <p className={styles.authorTitle}>{data.authorTitle}</p>
              </div>
            </div>
          </Reveal>

          {/* Animated Stats Counter Block */}
          <div className={styles.statsCard}>
            <div className={styles.statsGrid}>
              {data.stats.map((stat, idx) => (
                <Reveal key={idx} delay={idx * 70} className={styles.statBox}>
                  <StatCounter
                    value={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    label={stat.label}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
