import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { ShowMoreButton } from "@/components/forms/ShowMoreButton";
import { ButtonLink } from "@/components/ui/Button";
import { ImageGallery } from "@/components/ui/ImageGallery";
import { getSubItemPageDataByPath, productSlug } from "@/lib/data/products";
import { erpFileUrl, erpFileUrls } from "@/lib/erpnext/client";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type SubItemPageProps = {
  params: Promise<{
    lang: string;
    "category-slug": string;
    "item-slug": string;
    "sub-item-list-slug": string;
    "sub-item-slug": string;
  }>;
};

export async function generateMetadata({
  params,
}: SubItemPageProps): Promise<Metadata> {
  const {
    lang,
    "category-slug": categorySlug,
    "item-slug": itemSlug,
    "sub-item-list-slug": subItemListSlug,
    "sub-item-slug": subItemSlug,
  } = await params;
  if (!isLocale(lang)) return {};

  const page = await getSubItemPageDataByPath(
    lang,
    categorySlug,
    itemSlug,
    subItemListSlug,
    subItemSlug,
  );
  if (!page) return {};

  const title = page.item.sub_item_name || page.item.name;
  const description = page.item.description || undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${subItemSlug}`,
      languages: {
        en: `/en/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${subItemSlug}`,
        ar: `/ar/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${subItemSlug}`,
        "x-default": `/en/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${subItemSlug}`,
      },
    },
  };
}

export default async function SubItemPage({ params }: SubItemPageProps) {
  const {
    lang,
    "category-slug": categorySlug,
    "item-slug": itemSlug,
    "sub-item-list-slug": subItemListSlug,
    "sub-item-slug": subItemSlug,
  } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, page] = await Promise.all([
    getDictionary(lang),
    getSubItemPageDataByPath(
      lang,
      categorySlug,
      itemSlug,
      subItemListSlug,
      subItemSlug,
    ),
  ]);
  if (!page) notFound();

  const subItemName = page.item.sub_item_name || page.item.name;
  const bannerImage = erpFileUrl(page.item.paner_of_page);
  const galleryImages = [
    ...erpFileUrls(page.item.sub_item_image),
    bannerImage,
  ].filter((image): image is string => Boolean(image));
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(
    /\D/g,
    "",
  );
  const whatsappMessage = dict.subItemPage.whatsappMessage.replace(
    "{name}",
    subItemName,
  );
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : null;
  const itemPath = `/products/${categorySlug}/${itemSlug}/${subItemListSlug}/${productSlug(subItemName)}`;
  const leadLabels = {
    closeMenu: dict.a11y.closeMenu,
    title: dict.leadCapture.title,
    description: dict.leadCapture.description,
    name: dict.form.name,
    phone: dict.form.phone,
    email: dict.form.email,
    nameRequired: dict.form.nameRequired,
    phoneRequired: dict.form.phoneRequired,
    emailInvalid: dict.form.emailInvalid,
    submit: dict.leadCapture.submit,
    submitting: dict.form.submitting,
    success: dict.leadCapture.success,
    error: dict.leadCapture.error,
  };

  return (
    <>
      <header
        className={`${styles.header} ${bannerImage ? styles.headerWithImage : ""}`}
        style={
          bannerImage
            ? ({ "--banner-image": `url(${bannerImage})` } as CSSProperties)
            : undefined
        }
      >
        <div className="container">
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <a href={localizedPath(lang, "/products")}>
              {page.product.product_category || page.product.name}
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={localizedPath(
                lang,
                `/products/${categorySlug}/${itemSlug}`,
              )}
            >
              {page.parentItem.item_category || page.parentItem.name}
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={localizedPath(
                lang,
                `/products/${categorySlug}/${itemSlug}/${subItemListSlug}`,
              )}
            >
              {page.list.page_header || page.list.name}
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{subItemName}</span>
          </nav>
          <p className="eyebrow">
            {page.list.sub_item_category || page.parentItem.item_category || ""}
          </p>
          <h1 className={styles.headerTitle}>{subItemName}</h1>
          {/* {page.item.summarize_features ? (
            <div
              className={styles.headerDescription}
              dangerouslySetInnerHTML={{ __html: page.item.summarize_features }}
            />
          ) : null} */}
        </div>
      </header>

      <main>
        <section className="section" aria-labelledby="sub-item-details-title">
          <div className="container">
            <div className={styles.detailsGrid}>
              <ImageGallery
                images={galleryImages}
                alt={subItemName}
                previousLabel={dict.subItemPage.previousImage}
                nextLabel={dict.subItemPage.nextImage}
              />

              <div className={styles.features}>
                <p className="eyebrow">
                  {page.list.page_header || page.list.name}
                </p>
                {/* <h2 id="sub-item-details-title">{subItemName}</h2> */}
                {page.item.key_feature ? (
                  <div
                    className={styles.richText}
                    dangerouslySetInnerHTML={{ __html: page.item.key_feature }}
                  />
                ) : page.item.summarize_features ? (
                  <div
                    className={styles.richText}
                    dangerouslySetInnerHTML={{
                      __html: page.item.summarize_features,
                    }}
                  />
                ) : null}
              </div>
            </div>

            <div className={styles.separator} />

            {page.item.description ? (
              <section
                className={styles.description}
                aria-labelledby="description-title"
              >
                {/* <h2 id="description-title">{dict.subItemPage.description}</h2> */}
                <div
                  className={styles.richText}
                  dangerouslySetInnerHTML={{ __html: page.item.description }}
                />
              </section>
            ) : null}

            <section
              className={styles.cta}
              aria-labelledby="sub-item-cta-title"
            >
              <div>
                <h2 id="sub-item-cta-title">{subItemName}</h2>
                <p>{dict.leadCapture.description}</p>
              </div>
              <div className={styles.actions}>
                {whatsappHref ? (
                  <ButtonLink
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="lg"
                    icon="whatsapp"
                  >
                    {dict.subItemPage.moreDetails}
                  </ButtonLink>
                ) : null}
                <ShowMoreButton
                  resource={itemPath}
                  triggerLabel={dict.leadCapture.trigger}
                  labels={leadLabels}
                  variant="light"
                />
              </div>
            </section>
          </div>
        </section>
      </main>
    </>
  );
}
