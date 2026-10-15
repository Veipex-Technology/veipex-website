import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { EventItem } from "@/lib/content/types";
import styles from "./HomeSectionGrid.module.css";

export type LatestEventsProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  viewAllLabel: string;
  learnMoreLabel: string;
  events: EventItem[];
};

export function LatestEvents({
  locale,
  eyebrow,
  title,
  description,
  viewAllLabel,
  learnMoreLabel,
  events,
}: LatestEventsProps) {
  return (
    <section
      className="section section--alt"
      aria-labelledby="latest-events-title"
    >
      <div className="container">
        <SectionHeading
          id="latest-events-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <ul role="list" className={styles.grid3}>
          {events.map((ev, idx) => (
            <Card
              key={ev.slug}
              title={ev.title}
              description={ev.description}
              meta={`${ev.date} • ${ev.location}`}
              badge={ev.badge}
              icon={ev.icon}
              image={ev.image}
              href={localizedPath(locale, ev.href)}
              learnMoreLabel={learnMoreLabel}
              delay={idx * 80}
            />
          ))}
        </ul>

        <div className={styles.bottomAction}>
          <ButtonLink
            href={localizedPath(locale, "/events")}
            variant="secondary"
            icon="arrow"
          >
            {viewAllLabel}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
