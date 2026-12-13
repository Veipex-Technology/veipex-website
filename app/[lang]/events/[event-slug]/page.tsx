import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";

import { getEventDetail } from "@/lib/data/events";
import { isLocale } from "@/lib/i18n/config";

import styles from "./page.module.css";

type EventDetailPageProps = {
  params: Promise<{
    lang: string;
    "event-slug": string;
  }>;
};

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { lang, "event-slug": slug } = await params;

  if (!isLocale(lang)) return {};

  const event = await getEventDetail(lang, slug);

  if (!event) return {};

  return {
    title: event.title,
    description: event.intro || undefined,
  };
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { lang, "event-slug": slug } = await params;

  if (!isLocale(lang)) notFound();

  const event = await getEventDetail(lang, slug);

  if (!event) notFound();

  const contentType = event.contentType;

  const isMarkdown = contentType === "Markdown";

  const content =
    contentType === "Markdown"
      ? event.contentMarkdown || event.content
      : contentType === "HTML"
        ? event.contentHtml || event.content
        : event.content;

  const safeHtml = sanitizeHtml(content || "");

  return (
    <>
      {/* Event Hero */}
      <header className={styles.hero}>
        {event.image && (
          <Image
            src={event.image}
            alt={event.title}
            fill
            priority
            unoptimized
            className={styles.heroImage}
          />
        )}

        <div className={styles.heroShade} />

        <div className={`container ${styles.heroContent}`}>
          <p className="eyebrow">{event.location || "Event"}</p>

          <h1>{event.title}</h1>

          <div className={styles.heroMeta}>
            {event.publishedOn && <span>{event.publishedOn}</span>}

            {event.creator && <span>{event.creator}</span>}

            {event.readTime !== null && <span>{event.readTime} min read</span>}
          </div>
        </div>
      </header>

      {/* Event Content */}
      <main>
        <section className="section">
          <div className={`container ${styles.layout}`}>
            <article className={styles.content}>
              {/* Event Introduction */}
              {event.intro && (
                <section>
                  <h2>About This Event</h2>

                  <p>{event.intro}</p>
                </section>
              )}

              {/* Main Content */}
              {content && (
                <section>
                  {isMarkdown ? (
                    <pre
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        fontFamily: "inherit",
                      }}
                    >
                      {content}
                    </pre>
                  ) : (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: safeHtml,
                      }}
                    />
                  )}
                </section>
              )}

              {/* Event Gallery */}
              {event.gallery.length > 0 && (
                <section className={styles.listSection}>
                  <h2>Event Gallery</h2>

                  <div className={styles.gallery}>
                    {event.gallery.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className={styles.galleryItem}
                      >
                        <Image
                          src={image}
                          alt={`${event.title} - ${index + 1}`}
                          width={800}
                          height={600}
                          unoptimized
                          className={styles.galleryImage}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </article>

            {/* Event Information */}
            <aside className={styles.registration}>
              <div className={styles.infoPanel}>
                {event.publishedOn && (
                  <div>
                    <span>Published On</span>
                    <strong>{event.publishedOn}</strong>
                  </div>
                )}

                {event.creator && (
                  <div>
                    <span>Creator</span>
                    <strong>{event.creator}</strong>
                  </div>
                )}

                {event.location && (
                  <div>
                    <span>Location</span>
                    <strong>{event.location}</strong>
                  </div>
                )}

                {event.readTime !== null && (
                  <div>
                    <span>Reading Time</span>
                    <strong>{event.readTime} min</strong>
                  </div>
                )}

                <div>
                  <span>Content Type</span>
                  <strong>{event.contentType}</strong>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}
