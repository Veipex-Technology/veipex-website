import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { erpFileUrl } from "@/lib/erpnext/client";
import { getTechnologyCatalog } from "@/lib/data/technology";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type TechnologiesPageProps = {
  params: Promise<{ lang: string }>;
};

const BLUR_DATA_URL =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30' viewBox='0 0 40 30'%3E%3Crect width='40' height='30' fill='%235a43c1'/%3E%3C/svg%3E";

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
        className={`section section--alt ${styles.listSection}`}
        aria-labelledby="technologies-title"
      >
        <div className={`${styles.listContainer} container`}>
          {catalog.technologies.length > 0 ? (
            <ul id="technologies-title" role="list" className={styles.grid}>
              {catalog.technologies.map((technology, index) => {
                const slug = technology.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "");
                const title =
                  technology.title ||
                  technology.technology_category ||
                  technology.name;
                const category =
                  technology.label ||
                  technology.technology_category ||
                  page.eyebrow;
                const image = erpFileUrl(
                  technology.image || technology.custom_image,
                );
                const features = (technology.features ?? [])
                  .map(
                    (feature) =>
                      feature.title ||
                      feature.label ||
                      feature.feature ||
                      feature.description,
                  )
                  .filter((feature): feature is string => Boolean(feature))
                  .slice(0, 3);
                return (
                  <Reveal
                    key={technology.name}
                    as="li"
                    className={styles.row}
                    delay={index * 70}
                  >
                    <div className={styles.content}>
                      <p className={styles.category}>{category}</p>
                      <h2 className={styles.rowTitle}>{title}</h2>
                      {technology.description ? (
                        <div
                          className={styles.rowDescription}
                          dangerouslySetInnerHTML={{
                            __html: technology.description,
                          }}
                        />
                      ) : null}
                      {features.length > 0 ? (
                        <ul role="list" className={styles.features}>
                          {features.map((feature) => (
                            <li key={feature}>
                              <span className={styles.featureIcon}>
                                <Icon name="check" size={15} />
                              </span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <a
                        className={styles.learnMore}
                        href={localizedPath(lang, `/technologies/${slug}`)}
                      >
                        <span>{dict.cta.learnMore}</span>
                        <Icon name="arrow" size={18} />
                      </a>
                    </div>

                    <div className={styles.media}>
                      {image ? (
                        <Image
                          src={image}
                          alt={title}
                          width={720}
                          height={540}
                          sizes="(max-width: 767px) 100vw, 50vw"
                          placeholder="blur"
                          blurDataURL={BLUR_DATA_URL}
                          loading="lazy"
                          unoptimized
                        />
                      ) : (
                        <div className={styles.placeholder} aria-label={title}>
                          <span className={styles.logo}>V</span>
                        </div>
                      )}
                    </div>
                  </Reveal>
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
