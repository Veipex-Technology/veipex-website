import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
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
  searchParams: Promise<{ series?: string | string[] }>;
};

type SidebarLink = {
  label: string;
  href: string;
  active: boolean;
};

const fallbackBlurDataUrl =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'%3E%3Crect width='40' height='30' fill='%23f6f7fc'/%3E%3C/svg%3E";

function getProductFeatures(value: string | null | undefined): string[] {
  if (!value) return [];

  return value
    .replace(/<li[^>]*>/gi, "\n")
    .replace(/<\/li>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split(/\n|[•|;]/)
    .map((feature) => feature.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 4);
}

function isDisplayableProductName(
  name: string | null | undefined,
): name is string {
  const value = name?.trim();
  if (!value) return false;
  return !(value.length > 8 && /^[a-z0-9_-]+$/.test(value));
}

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
  searchParams,
}: SubItemListPageProps) {
  const {
    lang,
    "category-slug": categorySlug,
    "item-slug": itemSlug,
    "sub-item-list-slug": subItemListSlug,
  } = await params;
  if (!isLocale(lang)) notFound();

  const { series: rawSeries } = await searchParams;
  const selectedSeries = Array.isArray(rawSeries) ? rawSeries[0] : rawSeries;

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

  // ----------------------------------------------------------
  // Dynamic sidebar data
  // ----------------------------------------------------------
  const itemBasePath = `/products/${categorySlug}/${itemSlug}`;
  const currentListPath = localizedPath(
    lang,
    `${itemBasePath}/${subItemListSlug}`,
  );

  const categoryLinks: SidebarLink[] = page.siblingLists.map((list) => {
    const slug = productSlug(list.name);
    return {
      label: list.sub_item_category || list.page_header || list.name,
      href: localizedPath(lang, `${itemBasePath}/${slug}`),
      active: slug === subItemListSlug,
    };
  });

  const seriesLinks: SidebarLink[] = page.series.map((series) => {
    const slug = productSlug(series.name);
    return {
      label: series.name,
      href: `${currentListPath}?series=${encodeURIComponent(slug)}`,
      active: slug === selectedSeries,
    };
  });

  // ----------------------------------------------------------
  // Product cards (filtered by selected series, if any)
  // ----------------------------------------------------------
  const products = page.items
    .filter(
      (subItem) =>
        !selectedSeries ||
        (subItem.assigned_to_series_number !== null &&
          productSlug(subItem.assigned_to_series_number) === selectedSeries),
    )
    .map((subItem) => {
      const name = subItem.sub_item_name?.trim() || subItem.name?.trim();
      if (!isDisplayableProductName(name)) return null;

      const features = getProductFeatures(
        subItem.summarize_features ||
          subItem.key_feature ||
          subItem.description,
      );
      return {
        ...subItem,
        name,
        features,
        panerImage: erpFileUrl(subItem.paner_of_page),
        image: erpFileUrl(subItem.sub_item_image),
      };
    })
    .filter(
      (product): product is NonNullable<typeof product> => product !== null,
    );

  return (
    <>
      <header
        className={`${styles.header} ${coverImage ? styles.headerWithImage : ""}`}
      >
        {coverImage ? (
          <Image
            className={styles.headerImage}
            src={coverImage}
            alt=""
            fill
            sizes="100vw"
            priority
          />
        ) : null}
        {coverImage ? (
          <div className={styles.headerOverlay} aria-hidden="true" />
        ) : null}
        <div className="container">
          <div className={styles.headerContent}>
            <span className="eyebrow">
              {page.list.sub_item_category ||
                page.item.item_category ||
                page.item.name}
            </span>
            <h1 className={styles.headerTitle}>{headerTitle}</h1>
            {headerDescription ? (
              <p
                className={styles.headerSubtitle}
                dangerouslySetInnerHTML={{ __html: headerDescription }}
              />
            ) : null}
          </div>
          {pageDescription ? (
            <div
              className={styles.headerDescription}
              dangerouslySetInnerHTML={{ __html: pageDescription }}
            />
          ) : null}
        </div>
      </header>

      <section className="section" aria-labelledby="sub-item-list-title">
        <div className={`${styles.pageContainer} container`}>
          <details className={styles.filters} open>
            <summary className={styles.filterToggle}>
              <span className={styles.closeFilters}>Close filters</span>
              <span className={styles.openFilters}>Open filters</span>
              <span className={styles.filterIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
              </span>
            </summary>

            <div className={styles.contentLayout}>
              <aside className={styles.sidebar} aria-label="Product filters">
                {categoryLinks.length > 0 ? (
                  <nav className={styles.sidebarGroup} aria-label="Categories">
                    {categoryLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className={link.active ? styles.activeLink : undefined}
                      >
                        <span aria-hidden="true">&gt;</span>
                        {link.label}
                      </a>
                    ))}
                  </nav>
                ) : null}

                {seriesLinks.length > 0 ? (
                  <div className={styles.sidebarGroup}>
                    <h2>Series</h2>
                    <nav aria-label="Series">
                      {selectedSeries ? (
                        <a href={currentListPath}>
                          <span aria-hidden="true">&gt;</span>
                          All series
                        </a>
                      ) : null}
                      {seriesLinks.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          className={
                            link.active ? styles.activeLink : undefined
                          }
                        >
                          <span aria-hidden="true">&gt;</span>
                          {link.label}
                        </a>
                      ))}
                    </nav>
                  </div>
                ) : null}
              </aside>

              {products.length > 0 ? (
                <ul role="list" className={styles.grid}>
                  {products.map((product) => (
                    <li key={product.name} className={styles.cardItem}>
                      <a
                        className={styles.productCard}
                        href={localizedPath(
                          lang,
                          `/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${productSlug(product.name)}`,
                        )}
                      >
                        <div className={styles.productImage}>
                          {product.panerImage || product.image ? (
                            <Image
                              src={product.panerImage || product.image || ""}
                              alt={product.name}
                              fill
                              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                              placeholder="blur"
                              blurDataURL={fallbackBlurDataUrl}
                              loading="lazy"
                              unoptimized
                            />
                          ) : (
                            <span className={styles.imagePlaceholder}>
                              {product.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div className={styles.cardBody}>
                          <h2 className={styles.productName}>
                            <span aria-hidden="true">&gt;</span>
                            {product.name}
                          </h2>
                          <div className={styles.cardDivider} />
                          {product.features.length > 0 ? (
                            <ul role="list" className={styles.features}>
                              {product.features.map((feature) => (
                                <li key={feature}>
                                  <Icon name="check" size={14} />
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className={styles.noFeatures}>
                              {dict.states.contentUnavailable}
                            </p>
                          )}
                          <span className={styles.learnMore}>
                            {dict.cta.learnMore}
                            <Icon name="arrow" size={16} />
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>{dict.states.contentUnavailable}</p>
              )}
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
