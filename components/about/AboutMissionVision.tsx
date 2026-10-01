import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { MissionVisionValueItem } from "@/lib/data/about";
import styles from "./AboutMissionVision.module.css";

export type AboutMissionVisionProps = {
  eyebrow: string;
  title: string;
  description: string;
  items: MissionVisionValueItem[];
};

export function AboutMissionVision({
  eyebrow,
  title,
  description,
  items,
}: AboutMissionVisionProps) {
  return (
    <section className="section section--alt" aria-labelledby="about-mvv-title">
      <div className="container">
        <SectionHeading
          id="about-mvv-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.grid}>
          {items.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 80} className={styles.card}>
              {/* Image / Graphic Visual Header */}
              <div className={styles.mediaWrap}>
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className={styles.image}
                  />
                ) : (
                  <div className={styles.iconVisual} data-variant={item.id}>
                    <div className={styles.decorCircle} />
                    <Icon name={item.icon} size={40} className={styles.visualIcon} />
                  </div>
                )}
                <span className={styles.tagBadge}>{item.tag}</span>
              </div>

              {/* Text content */}
              <div className={styles.body}>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardDescription}>{item.description}</p>

                {item.highlights && item.highlights.length > 0 ? (
                  <ul role="list" className={styles.highlightsList}>
                    {item.highlights.map((highlight, hIdx) => (
                      <li key={hIdx} className={styles.highlightItem}>
                        <Icon name="check" size={16} className={styles.checkIcon} />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
