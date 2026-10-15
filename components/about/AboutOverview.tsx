import { Reveal } from "@/components/ui/Reveal";
import { DemoBanner } from "@/components/ui/DemoBanner";
import type { Locale } from "@/lib/i18n/config";
import type { AboutOverviewData } from "@/lib/data/about";
import styles from "./AboutOverview.module.css";

export type AboutOverviewProps = {
  locale: Locale;
  data: AboutOverviewData;
};

export function AboutOverview({ locale, data }: AboutOverviewProps) {
  const storyParagraphs = data.storyParagraphs.slice(0, 3);

  return (
    <section className="section" aria-labelledby="about-overview-title">
      <div className="container">
        {/* Narrative / Who We Are Block */}
        <div className={styles.storyCard}>
          <div className={styles.storyHead}>
            <Reveal>
              <span className="eyebrow">{data.eyebrow}</span>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="about-overview-title" className={styles.storyTitle}>
                {data.title}
              </h2>
            </Reveal>
            <Reveal delay={140}>
              <p className={styles.lead}>{data.lead}</p>
            </Reveal>
          </div>

          <div className={styles.paragraphsGrid}>
            {storyParagraphs.map((para, idx) => (
              <Reveal key={idx} delay={idx * 80} className={styles.paraItem}>
                <div
                  className={styles.imagePlaceholder}
                  aria-label={`Story image placeholder ${idx + 1}`}
                >
                  <span aria-hidden="true">IMAGE SLOT</span>
                </div>
                <div className={styles.paraContent}>
                  <div className={styles.paraNumber} aria-hidden="true">
                    0{idx + 1}
                  </div>
                  <p className={styles.paragraph}>{para}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <DemoBanner
          locale={locale}
          title={data.demoTitle}
          description={data.demoDescription}
          ctaText={data.ctaText}
          ctaHref={data.ctaHref}
        />
      </div>
    </section>
  );
}
