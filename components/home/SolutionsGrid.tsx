import Link from "next/link";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { HomeContent, Solution } from "@/lib/content/types";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./SolutionsGrid.module.css";

const accents = [
  "var(--color-primary)",
  "var(--color-secondary)",
  "var(--color-accent)",
  "var(--color-teal)",
];

type SolutionsGridProps = {
  locale: Locale;
  intro: HomeContent["solutionsIntro"];
  solutions: Solution[];
  learnMore: string;
};

export function SolutionsGrid({
  locale,
  intro,
  solutions,
  learnMore,
}: SolutionsGridProps) {
  return (
    <section className="section" aria-labelledby="solutions-title">
      <div className="container">
        <SectionHeading
          id="solutions-title"
          eyebrow={intro.eyebrow}
          title={intro.title}
          description={intro.description}
        />
        <ul role="list" className={styles.grid}>
          {solutions.map((solution, index) => (
            <Reveal as="li" key={solution.slug} delay={(index % 4) * 80}>
              <Link
                href={localizedPath(locale, `/products/${solution.slug}`)}
                className={styles.card}
                style={
                  {
                    "--card-accent": accents[index % accents.length],
                  } as React.CSSProperties
                }
              >
                <span className={styles.icon}>
                  <Icon name={solution.icon} size={28} />
                </span>
                <h3 className={styles.title}>{solution.title}</h3>
                <p className={styles.summary}>{solution.summary}</p>
                <span className={styles.more}>
                  {learnMore}
                  <Icon name="arrow" size={16} />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
