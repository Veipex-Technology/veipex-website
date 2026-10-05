import { Icon, type IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./OurValues.module.css";

export type ValueItem = {
  icon: IconName;
  title: string;
  description: string;
};

export type OurValuesProps = {
  eyebrow: string;
  title: string;
  description: string;
  items: ValueItem[];
};

export function OurValues({
  eyebrow,
  title,
  description,
  items,
}: OurValuesProps) {
  return (
    <section
      className="section section--alt"
      aria-labelledby="our-values-title"
    >
      <div className="container">
        <SectionHeading
          id="our-values-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.grid}>
          {items.map((item, idx) => (
            <Reveal key={idx} delay={idx * 80} className={styles.valueCard}>
              <div className={styles.cardContent}>
                <span className={styles.number} aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.valueTitle}>{item.title}</h3>
                <p className={styles.valueDescription}>{item.description}</p>
              </div>
              <div className={styles.iconWrap} aria-hidden="true">
                <Icon name={item.icon} size={28} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
