import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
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

        {/* Solutions Portfolio Showcase */}
        <div className={styles.solutionsSection}>
          <SectionHeading
            title={data.solutionsHeadline}
            description="Our distribution ecosystem covers the core layers of modern enterprise IT, backed by certified technical architecture and bilingual support."
          />

          <div className={styles.solutionsGrid}>
            {data.solutions.map((sol, idx) => (
              <Reveal
                key={idx}
                delay={idx * 60}
                className={styles.solutionCard}
              >
                <div className={styles.solIconWrap}>
                  <Icon name={sol.icon} size={26} />
                </div>
                <h3 className={styles.solTitle}>{sol.title}</h3>
                <p className={styles.solDesc}>{sol.description}</p>
              </Reveal>
            ))}
          </div>

          {/* Prominent Demo Callout */}
          <Reveal delay={160} className={styles.demoBanner}>
            <div className={styles.bannerText}>
              <h3 className={styles.bannerTitle}>
                Explore our enterprise technology stack in action
              </h3>
              <p className={styles.bannerSubtitle}>
                Schedule an architectural sizing session and live hands-on
                demonstration with our engineering specialists.
              </p>
            </div>
            <div className={styles.bannerAction}>
              <ButtonLink
                href={localizedPath(locale, data.ctaHref)}
                variant="primary"
                size="lg"
                icon="arrow"
              >
                {data.ctaText}
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
