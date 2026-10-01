import type { FeatureItem } from "@/lib/content/types";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./FeatureGrid.module.css";

type FeatureGridProps = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  items: FeatureItem[];
  columns?: 3 | 4;
  alt?: boolean;
};

export function FeatureGrid({
  id,
  eyebrow,
  title,
  description,
  items,
  columns = 3,
  alt = false,
}: FeatureGridProps) {
  return (
    <section
      className={`section ${alt ? "section--alt" : ""}`}
      aria-labelledby={id}
    >
      <div className="container">
        <SectionHeading
          id={id}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <ul
          role="list"
          className={`${styles.grid} ${columns === 4 ? styles.four : ""}`}
        >
          {items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 90}>
              <div className={styles.item}>
                <span className={styles.icon}>
                  <Icon name={item.icon} size={26} />
                </span>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.description}>{item.description}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
