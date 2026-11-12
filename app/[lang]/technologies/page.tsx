import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { erpFileUrl } from "@/lib/erpnext/client";
import { getTechnologyCatalog } from "@/lib/data/technology";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";
import { getErpImageUrl } from "@/lib/erpnext/erp-image";

type TechnologiesPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: TechnologiesPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const dict = await getDictionary(lang);
  return {
    title: dict.technologiesPage.title,
    description: dict.technologiesPage.description,
    alternates: {
      canonical: `/${lang}/technologies`,
      languages: {
        en: "/en/technologies",
        ar: "/ar/technologies",
        "x-default": "/en/technologies",
      },
    },
  };
}

export default async function TechnologiesPage({
  params,
}: TechnologiesPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, catalog] = await Promise.all([
    getDictionary(lang),
    getTechnologyCatalog(lang),
  ]);
  const page = dict.technologiesPage;

  return (
    <>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">{page.eyebrow}</span>
          <h1 className={styles.title}>{page.title}</h1>
          <p className={styles.description}>{page.description}</p>
        </div>
      </header>

      <section
        className="section section--alt"
        aria-labelledby="technologies-title"
      >
        <div className="container">
          {/* <SectionHeading
            id="technologies-title"
            eyebrow={page.eyebrow}
            title={page.title}
            description={page.description}
          /> */}
          {catalog.technologies.length > 0 ? (
            <ul role="list" className={styles.grid}>
              {catalog.technologies.map((technology, index) => {
                const slug = technology.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "");
                return (
                  <Card
                    key={technology.name}
                    title={technology.technology_category || technology.name}
                    description={technology.description || undefined}
                    image={getErpImageUrl(technology.custom_image)}
                    icon="chip"
                    unoptimizedImage
                    href={localizedPath(lang, `/technologies/${slug}`)}
                    learnMoreLabel={dict.cta.learnMore}
                    delay={index * 70}
                  />
                );
              })}
            </ul>
          ) : (
            <p className={styles.empty}>{dict.states.contentUnavailable}</p>
          )}
        </div>
      </section>
    </>
  );
}
