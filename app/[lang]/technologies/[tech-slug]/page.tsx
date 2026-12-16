import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";

import { ButtonLink } from "@/components/ui/Button";
import { getTechnologyPageData } from "@/lib/data/technology";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";

import { TechnologyStackCard } from "./TechnologyStackCard";
import styles from "./page.module.css";

type TechnologyPageProps = {
  params: Promise<{ lang: string; "tech-slug": string }>;
};

export async function generateMetadata({
  params,
}: TechnologyPageProps): Promise<Metadata> {
  const { lang, "tech-slug": techSlug } = await params;

  if (!isLocale(lang)) return {};

  const page = await getTechnologyPageData(lang, techSlug);

  if (!page) return {};

  const title =
    (lang === "ar"
      ? page.technology.technology_category_ar ||
        page.technology.technology_category
      : page.technology.technology_category) || page.technology.name;

  return {
    title,
    description: page.technology.description || undefined,
    alternates: {
      canonical: `/${lang}/technologies/${techSlug}`,
      languages: {
        en: `/en/technologies/${techSlug}`,
        ar: `/ar/technologies/${techSlug}`,
        "x-default": `/en/technologies/${techSlug}`,
      },
    },
  };
}

export default async function TechnologyPage({ params }: TechnologyPageProps) {
  const { lang, "tech-slug": techSlug } = await params;

  if (!isLocale(lang)) notFound();

  const [dict, page] = await Promise.all([
    getDictionary(lang),
    getTechnologyPageData(lang, techSlug),
  ]);

  if (!page) notFound();

  const title =
    (lang === "ar"
      ? page.technology.technology_category_ar ||
        page.technology.technology_category
      : page.technology.technology_category) || page.technology.name;

  // =====================================================
  // HERO IMAGE PRIORITY
  // 1. ERPNext Page Header
  // 2. ERPNext Custom Image
  // 3. No background image
  // =====================================================

  const heroImage = page.technology.custom_page_header || null;
  const heroStyle: CSSProperties | undefined = heroImage
    ? ({
        "--hero-image": `url("${heroImage.replace(/["\\]/g, "\\$&")}")`,
      } as CSSProperties)
    : undefined;

  return (
    <>
      {/* TECHNOLOGY HERO HEADER */}

      <header
        className={`${styles.header} ${
          heroImage ? styles.headerWithImage : ""
        }`}
        style={
          heroImage
            ? ({
                "--hero-image": `url("${heroImage}")`,
              } as CSSProperties)
            : undefined
        }
      >
        <div className="container">
          <p className="eyebrow">{dict.technologiesPage.eyebrow}</p>

          <h1 className={styles.title}>{title}</h1>

          {page.technology.description ? (
            <div
              className={`${styles.description} ${styles.richText}`}
              dangerouslySetInnerHTML={{
                __html: page.technology.description,
              }}
            />
          ) : null}

          <ButtonLink
            href={localizedPath(lang, "/request-demo")}
            variant="primary"
            size="lg"
            icon="arrow"
          >
            {dict.cta.bookDemo}
          </ButtonLink>
        </div>
      </header>

      {/* TECHNOLOGY ITEMS SECTION */}

      <section
        className={`section section--alt ${styles.itemsSection}`}
        aria-labelledby="technology-items-title"
      >
        <div className="container">
          <div className={styles.sectionHeading}>
            <span className="eyebrow">{dict.technologyDetail.itemsTitle}</span>

            <h2 id="technology-items-title">
              {dict.technologyDetail.itemsTitle}
            </h2>

            <p>{dict.technologyDetail.itemsDescription}</p>
          </div>

          {page.items.length > 0 ? (
            <ul role="list" className={styles.grid}>
              {page.items.map((item, index) => (
                <TechnologyStackCard
                  key={item.name}
                  index={index}
                  isLast={index === page.items.length - 1}
                  isRtl={lang === "ar"}
                  title={item.technology_item_name || item.name}
                  arabicTitle={item.custom_arabic_technology_item_name}
                  description={
                    lang === "ar"
                      ? item.custom_arabic_description || item.description
                      : item.description
                  }
                  image={
                    item.image_of_technology_item || item.custom_image || null
                  }
                />
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>{dict.states.contentUnavailable}</p>
          )}
        </div>
      </section>

      {/* TECHNOLOGY CTA SECTION */}

      <section
        className={styles.ctaSection}
        aria-labelledby="technology-cta-title"
      >
        <div className="container">
          <div className={styles.cta}>
            <div>
              <h2 id="technology-cta-title">{title}</h2>

              <p>{dict.technologyDetail.bookDemoDescription}</p>
            </div>

            <ButtonLink
              href={localizedPath(lang, "/request-demo")}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {dict.cta.bookDemo}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
