import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AboutOverviewData } from "@/lib/data/about";
import styles from "./AboutSolutionsPortfolio.module.css";

export type AboutSolutionsPortfolioProps = {
  title: string;
  description: string;
  solutions: AboutOverviewData["solutions"];
};

export function AboutSolutionsPortfolio({
  title,
  description,
  solutions,
}: AboutSolutionsPortfolioProps) {
  return (
    <section className="section" aria-labelledby="about-solutions-title">
      <div className="container">
        <SectionHeading
          id="about-solutions-title"
          title={title}
          description={description}
        />

        <div className={styles.grid}>
          {solutions.map((solution, index) => (
            <Reveal
              key={solution.title}
              delay={index * 60}
              className={styles.card}
            >
              <div className={styles.iconWrap}>
                <Icon name={solution.icon} size={26} />
              </div>
              <h3 className={styles.title}>{solution.title}</h3>
              <p className={styles.description}>{solution.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
