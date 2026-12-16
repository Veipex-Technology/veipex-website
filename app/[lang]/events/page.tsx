import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { getEvents } from "@/lib/data/events";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type EventsPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: EventsPageProps): Promise<Metadata> {
  const { lang } = await params;

  if (!isLocale(lang)) return {};

  const dict = await getDictionary(lang);

  return {
    title: dict.eventsPage.title,
    description: dict.eventsPage.description,
  };
}

// "2026-02-12" -> "February 12, 2026" (or the Arabic equivalent)
function formatDate(value: string, lang: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

export default async function EventsPage({ params }: EventsPageProps) {
  const { lang } = await params;

  if (!isLocale(lang)) notFound();

  const [dict, events] = await Promise.all([
    getDictionary(lang),
    getEvents(lang),
  ]);

  const copy = dict.eventsPage;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">{copy.eyebrow}</p>

          <h1>{copy.title}</h1>

          <p>{copy.description}</p>
        </div>
      </header>

      <main>
        <section className="section">
          <div className="container">
            <h2 className={styles.sectionTitle}>{copy.eventHighlights}</h2>

            {events.length > 0 ? (
              <ul className={styles.grid} role="list">
                {events.map((event, index) => (
                  <Card
                    key={event.slug}
                    title={event.title}
                    description={event.description}
                    image={event.image}
                    icon={event.icon}
                    href={localizedPath(lang, event.href)}
                    learnMoreLabel={copy.readMore}
                    meta={event.date ? formatDate(event.date, lang) : ""}
                    badge={lang === "ar" ? "فعالية" : event.badge}
                    unoptimizedImage
                    delay={index * 60}
                  />
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>{copy.noEvents}</p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
