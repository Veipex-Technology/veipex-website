import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";

import { getEventDetail } from "@/lib/data/events";
import { isLocale } from "@/lib/i18n/config";

import EventSlideshow from "./EventSlideshow";
import styles from "./page.module.css";

type EventDetailPageProps = {
  params: Promise<{
    lang: string;
    "event-slug": string;
  }>;
};

const labels = {
  en: {
    publishedOn: "Published On",
    creator: "Creator",
    location: "Location",
    mode: "Mode",
    event: "Event",
    about: "About This Event",
    highlights: "Event Highlights",
    readTime: (minutes: number) => `${minutes} min read`,
  },
  ar: {
    publishedOn: "تاريخ النشر",
    creator: "المنظِّم",
    location: "الموقع",
    mode: "طريقة الحضور",
    event: "فعالية",
    about: "عن هذه الفعالية",
    highlights: "أبرز محاور الفعالية",
    readTime: (minutes: number) => `مدة القراءة: ${minutes} دقيقة`,
  },
};

// Translates the known "mode" values coming from ERPNext
const arabicModes: Record<string, string> = {
  online: "عبر الإنترنت",
  virtual: "افتراضي",
  "in-person": "حضوري",
  "in person": "حضوري",
  hybrid: "مختلط",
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

// Turns the Text Editor HTML into one entry per list item, paragraph or line
function getHighlightItems(html: string): string[] {
  const safe = sanitizeHtml(html);
  const blocks = Array.from(
    safe.matchAll(/<(li|p|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/g),
    (match) => match[2],
  );

  return (blocks.length > 0 ? blocks : [safe])
    .flatMap((block) => block.split(/<br\s*\/?>/))
    .map((line) => sanitizeHtml(line).trim())
    .filter((line) => line.replace(/<[^>]*>/g, "").trim().length > 0);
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

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { lang, "event-slug": slug } = await params;

  if (!isLocale(lang)) notFound();

  const event = await getEventDetail(lang, slug);

  if (!event) notFound();

  const t = lang === "ar" ? labels.ar : labels.en;

  const contentType = event.contentType;

  const isMarkdown = contentType === "Markdown";

  const content =
    contentType === "Markdown"
      ? event.contentMarkdown || event.content
      : contentType === "HTML"
        ? event.contentHtml || event.content
        : event.content;

  const safeHtml = sanitizeHtml(content || "");

  const highlights = getHighlightItems(event.highlights);

  const date = event.publishedOn ? formatDate(event.publishedOn, lang) : "";

  const mode =
    lang === "ar"
      ? arabicModes[event.mode.toLowerCase()] || event.mode
      : event.mode;

  const details = [
    {
      label: t.publishedOn,
      value: date,
      icon: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
    },
    {
      label: t.creator,
      value: event.creator,
      icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1-4 4-5 7-5s6 1 7 5",
    },
    {
      label: t.location,
      value: event.location,
      icon: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    },
    {
      label: t.mode,
      value: mode,
      icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6",
    },
  ].filter((item) => item.value);

  return (
    <>
      {/* Event Hero */}
      <header className={styles.hero}>
        {event.pageHeader && (
          <Image
            src={event.pageHeader}
            alt={event.title}
            fill
            priority
            unoptimized
            className={styles.heroImage}
          />
        )}

        <div className={styles.heroShade} />

        <div className={`container ${styles.heroContent}`}>
          <p className="eyebrow">{event.location || t.event}</p>

          <h1>{event.title}</h1>

          <div className={styles.heroMeta}>
            {date && <span>{date}</span>}

            {event.creator && <span>{event.creator}</span>}

            {event.readTime !== null && (
              <span>{t.readTime(event.readTime)}</span>
            )}
          </div>
        </div>
      </header>

      {/* Event Content */}
      <main>
        <section className="section">
          {/* Event Information */}
          {details.length > 0 && (
            <div className="container">
              <dl className={styles.infoPanel}>
                {details.map((item) => (
                  <div key={item.label}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={item.icon} />
                    </svg>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className={`container ${styles.layout}`}>
            <article className={styles.content}>
              {/* Event Slideshow */}
              <EventSlideshow
                images={event.gallery}
                title={event.title}
                rtl={lang === "ar"}
              />

              {/* Event Introduction */}
              {event.intro && (
                <section>
                  <h2>{t.about}</h2>

                  <p className={styles.lead}>{event.intro}</p>
                </section>
              )}

              {/* Main Content */}
              {content && (
                <section className={styles.body}>
                  {isMarkdown ? (
                    <pre className={styles.markdown}>{content}</pre>
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
                  )}
                </section>
              )}
            </article>

            {/* Event Highlights */}
            <aside className={styles.registration}>
              {highlights.length > 0 && (
                <details className={styles.highlights} open>
                  <summary>{t.highlights}</summary>

                  <ol>
                    {highlights.map((item, index) => (
                      <li key={index}>
                        <span dangerouslySetInnerHTML={{ __html: item }} />
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}
