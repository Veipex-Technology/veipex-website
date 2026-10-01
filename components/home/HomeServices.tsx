import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { ServiceCard } from "@/lib/content/types";
import styles from "./HomeSectionGrid.module.css";

export type HomeServicesProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  learnMoreLabel: string;
  services: ServiceCard[];
};

export function HomeServices({
  locale,
  eyebrow,
  title,
  description,
  learnMoreLabel,
  services,
}: HomeServicesProps) {
  return (
    <section className="section" aria-labelledby="home-services-title">
      <div className="container">
        <SectionHeading
          id="home-services-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <ul role="list" className={styles.grid3}>
          {services.map((service, idx) => (
            <Card
              key={service.slug}
              title={service.title}
              description={service.description}
              icon={service.icon}
              image={service.image}
              href={localizedPath(locale, service.href)}
              learnMoreLabel={learnMoreLabel}
              delay={idx * 70}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
