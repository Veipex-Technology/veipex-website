import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactMap } from "@/components/contact/ContactMap";
import { CountryFlag } from "@/components/about/CountryFlags";
import { getRegionalPresence } from "@/lib/data/about";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale } from "@/lib/i18n/config";
import styles from "./page.module.css";
import { SocialLinks } from "@/components/contact/SocialLinks";

type ContactPageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.contactPage.title,
    description: dict.contactPage.description,
  };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, countries] = await Promise.all([
    getDictionary(lang),
    getRegionalPresence(lang),
  ]);
  const copy = dict.contactPage;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
      </header>
      <main className="section">
        <div className={`container ${styles.layout}`}>
          <section
            className={styles.presence}
            aria-labelledby="contact-presence-title"
          >
            <h2 id="contact-presence-title">{copy.presence}</h2>
            <div className={styles.countryList}>
              {countries.map((country) => (
                <article className={styles.country} key={country.id}>
                  <div className={styles.countryTop}>
                    <CountryFlag code={country.code} size={42} />
                    <div>
                      <h3>{country.countryName}</h3>
                      {country.capitalCity ? (
                        <span>{country.capitalCity}</span>
                      ) : null}
                    </div>
                  </div>
                  {country.role ? <p>{country.role}</p> : null}
                  {country.address ? (
                    <address>{country.address}</address>
                  ) : null}
                  {country.phone ? (
                    <a
                      href={`tel:${country.phone.replace(/\s+/g, "")}`}
                      dir="ltr"
                    >
                      {country.phone}
                    </a>
                  ) : null}
                  {country.email ? (
                    <a href={`mailto:${country.email}`} dir="ltr">
                      {country.email}
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
            <SocialLinks title={copy.socialTitle} />
          </section>
          <section
            className={styles.formColumn}
            aria-labelledby="contact-form-title"
          >
            <h2 id="contact-form-title">{copy.formTitle}</h2>
            <ContactForm labels={copy} />
          </section>
        </div>
      </main>
      <ContactMap
        eyebrow={copy.mapEyebrow}
        title={copy.mapTitle}
        description={copy.mapDescription}
      />
    </>
  );
}
