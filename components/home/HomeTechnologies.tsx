import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { TechnologyCard } from "@/lib/content/types";
import styles from "./HomeSectionGrid.module.css";

export type HomeTechnologiesProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  learnMoreLabel: string;
  technologies: TechnologyCard[];
};

export function HomeTechnologies({
  locale,
  eyebrow,
  title,
  description,
  learnMoreLabel,
  technologies,
}: HomeTechnologiesProps) {
  return (
    <section
      className="section section--alt"
      aria-labelledby="home-technologies-title"
    >
      <div className="container">
        <SectionHeading
          id="home-technologies-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <ul role="list" className={styles.grid4}>
          {technologies.map((tech, idx) => (
            <Card
              key={tech.slug}
              title={tech.title}
              description={tech.description}
              icon={tech.icon}
              image={tech.image}
              href={localizedPath(locale, tech.href)}
              learnMoreLabel={learnMoreLabel}
              delay={idx * 80}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
