import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSubItemListPageDataByPath, productSlug } from "@/lib/data/products";
import { erpFileUrl } from "@/lib/erpnext/client";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type SubItemListPageProps = {
  params: Promise<{
    lang: string;
    "category-slug": string;
    "item-slug": string;
    "sub-item-list-slug": string;
  }>;
};

export async function generateMetadata({
  params,
}: SubItemListPageProps): Promise<Metadata> {
  const {
    lang,
    "category-slug": categorySlug,
    "item-slug": itemSlug,
    "sub-item-list-slug": subItemListSlug,
  } = await params;
  if (!isLocale(lang)) return {};

  const page = await getSubItemListPageDataByPath(
    lang,
    categorySlug,
    itemSlug,
    subItemListSlug,
  );
  if (!page) return {};

  console.log(page);
  const title = page.list.page_header || page.list.name;
  const description =
    page.list.page_description || page.list.description || undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/products/${categorySlug}/${itemSlug}/${subItemListSlug}`,
      languages: {
        en: `/en/products/${categorySlug}/${itemSlug}/${subItemListSlug}`,
        ar: `/ar/products/${categorySlug}/${itemSlug}/${subItemListSlug}`,
        "x-default": `/en/products/${categorySlug}/${itemSlug}/${subItemListSlug}`,
      },
    },
  };
}

export default async function SubItemListPage({
  params,
}: SubItemListPageProps) {
  const {
    lang,
    "category-slug": categorySlug,
    "item-slug": itemSlug,
    "sub-item-list-slug": subItemListSlug,
  } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, page] = await Promise.all([
    getDictionary(lang),
    getSubItemListPageDataByPath(lang, categorySlug, itemSlug, subItemListSlug),
  ]);
  if (!page) notFound();

  const headerTitle = page.list.page_header || page.list.name;
  const headerDescription =
    page.list.page_subtitle ||
    page.list.description ||
    page.list.page_description;
  const coverImage = erpFileUrl(page.list.cover_image);
  const pageDescription = page.list.page_description;

  console.log(coverImage);
  return (
    <>
      <header
        className={`${styles.header} ${coverImage ? styles.headerWithImage : ""}`}
        style={
          coverImage
            ? ({ "--cover-image": `url(${coverImage})` } as CSSProperties)
            : undefined
        }
      >
        <div className="container">
          <div className={styles.headerContent}>
            <span className="eyebrow">
              {page.list.sub_item_category ||
                page.item.item_category ||
                page.item.name}
            </span>
            <h1 className={styles.headerTitle}>{headerTitle}</h1>
          </div>
          {pageDescription ? (
            <p
              className={styles.headerDescription}
              dangerouslySetInnerHTML={{ __html: pageDescription }}
            />
          ) : null}
        </div>
      </header>

      <section className="section" aria-labelledby="sub-item-list-title">
        <div className="container">
          {/* <div className={styles.details}>
            <SectionHeading
              id="sub-item-list-title"
              eyebrow={page.list.sub_item_category || undefined}
              title={page.list.name}
            />
            {detailsDescription ? (
              <div
                className={styles.richText}
                dangerouslySetInnerHTML={{ __html: detailsDescription }}
              />
            ) : null}
          </div> */}

          {/* {pageDescription ? (
            <div className={styles.pageDescription}>
              <div
                className={styles.richText}
                dangerouslySetInnerHTML={{ __html: pageDescription }}
              />
            </div>
          ) : null} */}

          <ul role="list" className={styles.grid}>
            {page.items.map((subItem, index) => (
              <Card
                key={subItem.name}
                title={subItem.sub_item_name || subItem.name}
                description={
                  subItem.summarize_features ||
                  subItem.description ||
                  subItem.key_feature ||
                  undefined
                }
                image={erpFileUrl(subItem.sub_item_image)}
                unoptimizedImage
                href={localizedPath(
                  lang,
                  `/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${productSlug(subItem.sub_item_name || subItem.name)}`,
                )}
                learnMoreLabel={dict.cta.learnMore}
                delay={index * 70}
              />
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
