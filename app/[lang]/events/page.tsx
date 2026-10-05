import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { getEventHighlights } from "@/lib/data/blogs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import { canRegister } from "@/lib/events";
import styles from "./page.module.css";

type EventsPageProps = { params: Promise<{ lang: string }> };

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

export default async function EventsPage({ params }: EventsPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, eventPosts] = await Promise.all([
    getDictionary(lang),
    getEventHighlights(lang),
  ]);
  const upcoming = eventPosts.filter((event) => canRegister(event));
  const highlights = eventPosts.filter((event) => !canRegister(event));
  const copy = dict.eventsPage;

  console.log(highlights);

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
            {highlights.length ? (
              <ul className={styles.grid} role="list">
                {highlights.map((event, index) => (
                  <Card
                    key={event.slug}
                    title={event.title}
                    description={event.excerpt}
                    image={event.image}
                    icon={event.icon}
                    href={localizedPath(lang, event.href)}
                    learnMoreLabel={copy.readMore}
                    meta={event.eventDate || event.date}
                    badge="Event"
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

        <section className={`${styles.upcomingSection} section`}>
          <div className="container">
            <h2 className={styles.sectionTitle}>{copy.upcoming}</h2>
            {upcoming.length ? (
              <ul className={styles.grid} role="list">
                {upcoming.map((event, index) => (
                  <Card
                    key={event.slug}
                    title={event.title}
                    description={event.excerpt}
                    image={event.image}
                    icon={event.icon}
                    href={localizedPath(lang, event.href)}
                    learnMoreLabel={copy.register}
                    meta={event.eventDate || event.date}
                    badge="Event"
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
