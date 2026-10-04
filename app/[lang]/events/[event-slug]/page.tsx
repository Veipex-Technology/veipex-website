import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { EventRegistrationForm } from "@/components/forms/EventRegistrationForm";
import { getEventDetail } from "@/lib/data/events";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale } from "@/lib/i18n/config";
import styles from "./page.module.css";

type EventDetailPageProps = {
  params: Promise<{ lang: string; "event-slug": string }>;
};

function isClosed(status: string, endDatetime: string | null) {
  return (
    status.toLowerCase() === "closed" ||
    Boolean(endDatetime && new Date(endDatetime).getTime() <= Date.now())
  );
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { lang, "event-slug": slug } = await params;
  if (!isLocale(lang)) return {};
  const event = await getEventDetail(lang, slug);
  if (!event) return {};
  return { title: event.title, description: event.description || undefined };
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { lang, "event-slug": slug } = await params;
  if (!isLocale(lang)) notFound();

  const [event, dict] = await Promise.all([
    getEventDetail(lang, slug),
    getDictionary(lang),
  ]);
  if (!event) notFound();

  const copy = dict.eventDetail;
  const closed = isClosed(event.registrationStatus, event.endDatetime);
  const registrationLabels = {
    name: copy.name,
    email: copy.email,
    phone: copy.phone,
    ticketType: copy.ticketType,
    ticketPlaceholder: copy.ticketPlaceholder,
    register: copy.register,
    submitting: copy.submitting,
    success: copy.success,
    error: copy.error,
    nameRequired: copy.nameRequired,
    emailInvalid: copy.emailInvalid,
    phoneRequired: copy.phoneRequired,
  };

  return (
    <>
      <header className={styles.hero}>
        {event.image ? (
          <Image
            src={event.image}
            alt=""
            fill
            priority
            unoptimized
            className={styles.heroImage}
          />
        ) : null}
        <div className={styles.heroShade} />
        <div className={`container ${styles.heroContent}`}>
          <p className="eyebrow">{event.mode}</p>
          <h1>{event.title}</h1>
          <div className={styles.heroMeta}>
            <span>{event.startsOn}</span>
            {event.venue ? <span>{event.venue}</span> : null}
          </div>
        </div>
      </header>

      <main>
        <section className="section">
          <div className={`container ${styles.layout}`}>
            <article className={styles.content}>
              <h2>{copy.description}</h2>
              <div dangerouslySetInnerHTML={{ __html: event.description }} />
              {event.speakers.length ? (
                <ListSection title={copy.speakers} items={event.speakers} />
              ) : null}
              {event.agenda.length ? (
                <ListSection title={copy.agenda} items={event.agenda} />
              ) : null}
              {event.participatingCompanies.length ? (
                <ListSection
                  title={copy.companies}
                  items={event.participatingCompanies}
                />
              ) : null}
            </article>

            <aside className={styles.registration}>
              <div className={styles.infoPanel}>
                <div>
                  <span>{copy.date}</span>
                  <strong>{event.startsOn}</strong>
                </div>
                <div>
                  <span>{copy.mode}</span>
                  <strong>{event.mode}</strong>
                </div>
                <div>
                  <span>{copy.venue}</span>
                  <strong>{event.venue || "—"}</strong>
                </div>
              </div>
              <div className={styles.formPanel}>
                {closed ? (
                  <div className={styles.closed} role="status">
                    <h2>{copy.registrationClosed}</h2>
                  </div>
                ) : (
                  <>
                    <h2>{copy.registration}</h2>
                    <p>{copy.registrationDescription}</p>
                    <EventRegistrationForm
                      eventSlug={event.slug}
                      ticketTypes={event.ticketTypes}
                      labels={registrationLabels}
                    />
                  </>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}

function ListSection({ title, items }: { title: string; items: string[] }) {
  return (
    <section className={styles.listSection}>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
