import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getPartners } from "@/lib/data/partners";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type PartnersPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: PartnersPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.partnersPage.title,
    description: dict.partnersPage.description,
    alternates: {
      canonical: `/${lang}/partners`,
      languages: {
        en: "/en/partners",
        ar: "/ar/partners",
        "x-default": "/en/partners",
      },
    },
  };
}

export default async function PartnersPage({ params }: PartnersPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, partners] = await Promise.all([
    getDictionary(lang),
    getPartners(lang),
  ]);
  const page = dict.partnersPage;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
          <ButtonLink
            href={localizedPath(lang, "/request-demo?type=partner")}
            variant="primary"
            size="lg"
            icon="arrow"
          >
            {page.becomePartner}
          </ButtonLink>
        </div>
      </header>

      <main className="section">
        <div className="container">
          {partners.length ? (
            <ul className={styles.grid} role="list">
              {partners.map((partner, index) => (
                <Card
                  key={partner.name}
                  title={partner.custom_title}
                  image={partner.logo}
                  imageAspect="square"
                  imageFit="contain"
                  unoptimizedImage
                  logoOnly
                  delay={index * 60}
                />
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>{page.empty}</p>
          )}
        </div>
      </main>

      <section className={styles.ctaSection}>
        <div className={`container ${styles.cta}`}>
          <div>
            <p className="eyebrow">{page.eyebrow}</p>
            <h2>{page.becomePartner}</h2>
          </div>
          <ButtonLink
            href={localizedPath(lang, "/request-demo?type=partner")}
            variant="light"
            size="lg"
            icon="arrow"
          >
            {page.becomePartner}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
