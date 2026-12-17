import "server-only";

import {
  erpFileUrl,
  getList,
  getLocalizedList,
  isErpConfigured,
} from "@/lib/erpnext/client";

import type { Locale } from "@/lib/i18n/config";

import type {
  FrappeIconField,
  MenuNode,
  ProductSubItemList,
} from "@/lib/content/types";

// ============================================================
// TYPES
// ============================================================

export type Product = FrappeIconField & {
  name: string;
  product_category: string | null;
  description: string | null;
  image: string | null;
};

export type ProductItem = FrappeIconField & {
  name: string;
  item_category: string | null;
  assigned_to_product: string | null;
  description: string | null;
  image: string | null;
};

export type SubItemList = FrappeIconField & {
  name: string;
  sub_item_category: string | null;
  custom_arabic_sub_item_category?: string | null;
  assigned_to_item: string | null;
  description: string | null;
  custom_arabic_description?: string | null;
  page_header: string | null;
  page_subtitle: string | null;
  custom_arabic_page_header?: string | null;
  custom_arabic_page_subtitle?: string | null;
  cover_image: string | null;
  image: string | null;
  short_description: string | null;
  page_description: string | null;
  custom_page_arabic_description?: string | null;
  modified?: string | null;
  creation?: string | null;
};

export type SubItem = FrappeIconField & {
  name: string;
  sub_item_name: string | null;
  assigned_to_sub_item_list: string | null;

  // Link to Series Sub Item DocType
  assigned_to_series_number: string | null;

  description: string | null;
  custom_arabic_description?: string | null;
  summarize_features: string | null;
  key_feature: string | null;
  sub_item_image: unknown;
  sheet_url: string | null;
  paner_of_page: string | null;
  custom_page_header: string | null;
};

export type SeriesSubItem = {
  name: string;
};

type FrappeFile = {
  file_url: string | null;
};

// ============================================================
// HELPERS
// ============================================================

const cache = { tags: ["products"] };
const homeProductsCache = { tags: ["products"], revalidate: 60 };
const HOME_PRODUCT_ORDER = [
  "hospitality-phones",
  "wireless-phones",
  "desk-phone",
  "headsets",
  "accessories",
  "audio-conference-devices",
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const productSlug = slugify;

/**
 * Returns the Arabic value when it has real content, otherwise the original.
 * A cleared ERPNext Text Editor can still hold empty HTML such as
 * <div><p><br></p></div>, so tags and &nbsp; are ignored in the check.
 */
function preferArabic(
  arabic: string | null | undefined,
  original: string | null,
): string | null {
  const content = arabic
    ?.replace(/<(?!img|video|iframe|table)[^>]*>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .trim();

  return arabic && content ? arabic : original;
}

/**
 * For the Arabic locale, replaces the page header, page subtitle, description,
 * page description and sub-item category with their custom Arabic fields when
 * they are filled in. Falls back to the original values when an Arabic field is empty.
 * For any other locale the record is returned unchanged.
 */
function localizeSubItemList(locale: Locale, record: SubItemList): SubItemList {
  if (locale !== "ar") return record;

  return {
    ...record,
    page_header: preferArabic(
      record.custom_arabic_page_header,
      record.page_header,
    ),
    page_subtitle: preferArabic(
      record.custom_arabic_page_subtitle,
      record.page_subtitle,
    ),
    description: preferArabic(
      record.custom_arabic_description,
      record.description,
    ),
    page_description: preferArabic(
      record.custom_page_arabic_description,
      record.page_description,
    ),
    sub_item_category: preferArabic(
      record.custom_arabic_sub_item_category,
      record.sub_item_category,
    ),
  };
}

/**
 * For the Arabic locale, replaces the Sub Item description with
 * custom_arabic_description when filled in. Falls back to the original.
 */
function localizeSubItem(locale: Locale, record: SubItem): SubItem {
  if (locale !== "ar") return record;

  return {
    ...record,
    description: preferArabic(
      record.custom_arabic_description,
      record.description,
    ),
  };
}

/**
 * Card / menu title.
 * Arabic: custom_arabic_sub_item_category wins, then the usual fallbacks.
 * Other locales: unchanged (page_header -> sub_item_category -> name).
 */
function getSubItemListTitle(locale: Locale, record: SubItemList): string {
  if (locale === "ar" && record.custom_arabic_sub_item_category?.trim()) {
    return record.custom_arabic_sub_item_category;
  }

  return record.page_header || record.sub_item_category || record.name;
}

// ============================================================
// SUB ITEM GALLERY
// ============================================================

async function getSubItemGallery(name: string): Promise<string[]> {
  if (!isErpConfigured()) return [];

  try {
    const files = await getList<FrappeFile>(
      "File",
      {
        fields: ["file_url"],
        filters: [
          ["attached_to_doctype", "=", "Sub Item"],
          ["attached_to_name", "=", name],
          ["attached_to_field", "=", "sub_item_image"],
        ],
        limit: 100,
      },
      cache,
    );

    return files.flatMap((file) => (file.file_url ? [file.file_url] : []));
  } catch {
    return [];
  }
}

// ============================================================
// HOMEPAGE FALLBACK DATA
// ============================================================

const fallbackHomeSubItemLists: Record<Locale, ProductSubItemList[]> = {
  en: [
    {
      slug: "next-gen-firewalls",
      title: "Next-Gen Firewalls & Threat Defense",
      category: "Cybersecurity",
      description:
        "High-throughput intrusion prevention, deep packet inspection, and unified threat management for enterprise edge and branch networks.",
      icon: "shield",
      href: "/products/next-gen-firewalls",
    },
    {
      slug: "enterprise-ip-phones",
      title: "Enterprise IP Telephony & Desk Phones",
      category: "VoIP & IP-PBX",
      description:
        "HD audio, color touchscreens, and multi-line SIP handsets engineered for high-call-volume receptionists, executives, and remote teams.",
      icon: "phone",
      href: "/products/enterprise-ip-phones",
    },
    {
      slug: "cloud-ip-pbx",
      title: "Unified Cloud IP-PBX Telephony Systems",
      category: "VoIP & IP-PBX",
      description:
        "Scalable communication platforms with IVR call routing, team queues, session recording, and seamless CRM voice integration.",
      icon: "server",
      href: "/products/cloud-ip-pbx",
    },
    {
      slug: "financial-supply-chain-erp",
      title: "ERPNext Financials & Supply Chain Management",
      category: "ERP",
      description:
        "Fully localized general ledger, multi-warehouse stock management, automated procurement, and regional VAT compliance.",
      icon: "chart",
      href: "/products/financial-supply-chain-erp",
    },
    {
      slug: "omnichannel-retail-pos",
      title: "Connected Point-of-Sale Hardware & Software",
      category: "CRM & POS",
      description:
        "Cloud-connected retail checkout counters, receipt printers, barcode scanners, and live inventory sync to central ERP.",
      icon: "cart",
      href: "/products/omnichannel-retail-pos",
    },
    {
      slug: "enterprise-custom-apps",
      title: "Custom Corporate Portals & Mobile Apps",
      category: "Websites & Mobile Apps",
      description:
        "Bespoke customer self-service web portals, native mobile apps, and custom workflow connectors built on Frappe Framework.",
      icon: "globe",
      href: "/products/enterprise-custom-apps",
    },
  ],

  ar: [
    {
      slug: "next-gen-firewalls",
      title: "جدران الحماية المتقدمة والحماية من التهديدات",
      category: "الأمن السيبراني",
      description:
        "أنظمة كشف ومنع التسلل عالية السعة، والفحص العميق للحزم، وإدارة التهديدات الموحدة لشبكات الفروع والمؤسسات.",
      icon: "shield",
      href: "/products/next-gen-firewalls",
    },
    {
      slug: "enterprise-ip-phones",
      title: "الهواتف المكتبية وهواتف IP للمؤسسات",
      category: "الاتصال الصوتي ومقاسم IP-PBX",
      description:
        "أجهزة هاتفية بتقنية الصوت فائق النقاء، وشاشات لمس ملونة، ودعم خطوط SIP متعددة للرؤساء وموظفي الاستقبال والفرق عن بُعد.",
      icon: "phone",
      href: "/products/enterprise-ip-phones",
    },
    {
      slug: "cloud-ip-pbx",
      title: "أنظمة المقاسم الهاتفية السحابية الموحدة",
      category: "الاتصال الصوتي ومقاسم IP-PBX",
      description:
        "منصات اتصال قابلة للتوسع مع توجيه المكالمات الآلي IVR، وطوابير الانتظار، وتسجيل المكالمات، وتكامل صوتي فوري مع CRM.",
      icon: "server",
      href: "/products/cloud-ip-pbx",
    },
    {
      slug: "financial-supply-chain-erp",
      title: "أنظمة ERPNext للمالية وسلاسل الإمداد",
      category: "أنظمة تخطيط الموارد ERP",
      description:
        "دفتر أستاذ عام معرب بالكامل، وإدارة المستودعات المتعددة، وأتمتة المشتريات، والامتثال الضريبي الإقليمي المعتمد.",
      icon: "chart",
      href: "/products/financial-supply-chain-erp",
    },
    {
      slug: "omnichannel-retail-pos",
      title: "حلول نقاط البيع المتكاملة لقطاع التجزئة",
      category: "إدارة العملاء ونقاط البيع",
      description:
        "محطات كاشير سحابية، وطابعات فواتير، وماسحات باركود، مع مزامنة فورية للمخزون مع نظام ERP المركزي.",
      icon: "cart",
      href: "/products/omnichannel-retail-pos",
    },
    {
      slug: "enterprise-custom-apps",
      title: "بوابات وتطبيقات المؤسسات المخصصة",
      category: "المواقع وتطبيقات الجوال",
      description:
        "بوابات خدمة ذاتية للعملاء، وتطبيقات جوال أصلية، ومسارات عمل مخصصة مبنية على منصة Frappe المفتوحة.",
      icon: "globe",
      href: "/products/enterprise-custom-apps",
    },
  ],
};

// ============================================================
// HOMEPAGE SUB ITEM LISTS
// Builds hierarchical URLs:
// /products/category/item/sub-item-list
// ============================================================

export async function getHomeSubItemLists(
  locale: Locale,
): Promise<ProductSubItemList[]> {
  if (isErpConfigured()) {
    try {
      const [products, items, rawRecords] = await Promise.all([
        getLocalizedList<Product>(
          "Products",
          locale,
          ["name", "product_category"],
          {},
          cache,
        ),

        getLocalizedList<ProductItem>(
          "Items",
          locale,
          ["name", "item_category", "assigned_to_product"],
          {},
          cache,
        ),

        getLocalizedList<SubItemList>(
          "Sub Item List",
          locale,
          [
            "name",
            "sub_item_category",
            "custom_arabic_sub_item_category",
            "assigned_to_item",
            "description",
            "custom_arabic_description",
            "page_header",
            "page_subtitle",
            "custom_arabic_page_header",
            "custom_arabic_page_subtitle",
            "cover_image",
            "page_description",
            "custom_page_arabic_description",
            "image",
            "custom_icon",
            "creation",
          ],
          { limit: 0, orderBy: "creation asc" },
          homeProductsCache,
        ),
      ]);

      const records = rawRecords.map((record) =>
        localizeSubItemList(locale, record),
      );

      if (records.length > 0) {
        // Oldest created first, with a stable tiebreaker for identical timestamps
        const orderedRecords = [...records].sort(
          (a, b) =>
            new Date(a.creation ?? 0).getTime() -
              new Date(b.creation ?? 0).getTime() ||
            a.name.localeCompare(b.name),
        );

        const mapped = orderedRecords.flatMap((subItemList) => {
          const parentItem = items.find(
            (item) => item.name === subItemList.assigned_to_item,
          );

          if (!parentItem) return [];

          const parentProduct = products.find(
            (product) => product.name === parentItem.assigned_to_product,
          );

          if (!parentProduct) return [];

          const categorySlug = slugify(parentProduct.name);
          const itemSlug = slugify(parentItem.name);
          const subItemSlug = slugify(subItemList.name);

          return [
            {
              slug: subItemSlug,

              title: getSubItemListTitle(locale, subItemList),

              category:
                parentItem.item_category ||
                parentProduct.product_category ||
                "",

              description:
                subItemList.description || subItemList.page_description || "",

              image: subItemList.image || null,

              icon: subItemList.custom_icon || "layers",

              href: `/products/${categorySlug}/${itemSlug}/${subItemSlug}`,
            },
          ];
        });

        if (mapped.length > 0) {
          return mapped.slice(0, 6);
        }
      }
    } catch (error) {
      console.error("Failed to fetch homepage product lists:", error);
    }
  }

  return fallbackHomeSubItemLists[locale];
}

// ============================================================
// PRODUCT CATALOG
// ============================================================

export async function getProductCatalog(locale: Locale) {
  const [products, items, rawSubItemLists, rawSubItems, series] =
    await Promise.all([
      getLocalizedList<Product>(
        "Products",
        locale,
        ["name", "product_category", "description", "image", "custom_icon"],
        {},
        cache,
      ),

      getLocalizedList<ProductItem>(
        "Items",
        locale,
        [
          "name",
          "item_category",
          "assigned_to_product",
          "description",
          "image",
          "custom_icon",
        ],
        {},
        cache,
      ),

      getLocalizedList<SubItemList>(
        "Sub Item List",
        locale,
        [
          "name",
          "sub_item_category",
          "custom_arabic_sub_item_category",
          "assigned_to_item",
          "description",
          "custom_arabic_description",
          "page_header",
          "page_subtitle",
          "custom_arabic_page_header",
          "custom_arabic_page_subtitle",
          "cover_image",
          "image",
          "short_description",
          "page_description",
          "custom_page_arabic_description",
          "custom_icon",
        ],
        {},
        cache,
      ),

      getLocalizedList<SubItem>(
        "Sub Item",
        locale,
        [
          "name",
          "sub_item_name",
          "assigned_to_sub_item_list",
          "assigned_to_series_number",
          "description",
          "custom_arabic_description",
          "summarize_features",
          "key_feature",
          "sub_item_image",
          "sheet_url",
          "paner_of_page",
          "custom_page_header",
          "custom_icon",
        ],
        {},
        cache,
      ),

      // Series Sub Item is optional for the page: if it fails, the series
      // filter is simply hidden instead of breaking the whole catalog.
      getLocalizedList<SeriesSubItem>(
        "Series Sub Item",
        locale,
        ["name"],
        {},
        cache,
      ).catch((error): SeriesSubItem[] => {
        console.error("Failed to fetch Series Sub Item:", error);
        return [];
      }),
    ]);

  const subItemLists = rawSubItemLists.map((record) =>
    localizeSubItemList(locale, record),
  );

  const subItems = rawSubItems.map((record) => localizeSubItem(locale, record));

  return {
    products,
    items,
    subItemLists,
    subItems,
    series,
  };
}

// ============================================================
// PRODUCT MENU
// ============================================================

/** Builds the three-level Product Category -> Item -> Sub-Item menu from ERPNext records. */
export async function getProductMenuFromErp(
  locale: Locale,
): Promise<MenuNode[]> {
  const { products, items, subItemLists } = await getProductCatalog(locale);

  return products.map((product) => ({
    slug: slugify(product.name),
    title: product.product_category || product.name,
    image: erpFileUrl(product.image),
    icon: product.custom_icon,

    children: items
      .filter((item) => item.assigned_to_product === product.name)
      .map((item) => ({
        slug: slugify(item.name),
        title: item.item_category || item.name,
        image: erpFileUrl(item.image),
        icon: item.custom_icon,

        children: subItemLists
          .filter((subItem) => subItem.assigned_to_item === item.name)
          .map((subItem) => ({
            slug: slugify(subItem.name),

            title: getSubItemListTitle(locale, subItem),

            description: subItem.short_description,

            image: erpFileUrl(subItem.image || subItem.cover_image),

            icon: subItem.custom_icon,
          })),
      })),
  }));
}

// ============================================================
// SUB ITEM LIST PAGE DATA
// ============================================================

export async function getSubItemListPageData(
  locale: Locale,
  subItemListSlug: string,
) {
  const catalog = await getProductCatalog(locale);

  const list = catalog.subItemLists.find(
    (item) => slugify(item.name) === subItemListSlug,
  );

  if (!list) return null;

  return {
    list,

    items: catalog.subItems.filter(
      (item) => item.assigned_to_sub_item_list === list.name,
    ),
  };
}

// ============================================================
// SUB ITEM PAGE DATA
// ============================================================

export async function getSubItemPageData(
  locale: Locale,
  subItemListSlug: string,
  subItemSlug: string,
) {
  const page = await getSubItemListPageData(locale, subItemListSlug);

  if (!page) return null;

  const item = page.items.find(
    (subItem) => slugify(subItem.sub_item_name || subItem.name) === subItemSlug,
  );

  if (!item) return null;

  return {
    ...page,
    item,
  };
}

// ============================================================
// SUB ITEM LIST PAGE DATA BY HIERARCHICAL PATH
// ============================================================

export async function getSubItemListPageDataByPath(
  locale: Locale,
  categorySlug: string,
  itemSlug: string,
  subItemListSlug: string,
) {
  const catalog = await getProductCatalog(locale);

  const product = catalog.products.find(
    (record) => slugify(record.name) === categorySlug,
  );

  if (!product) return null;

  const item = catalog.items.find(
    (record) =>
      record.assigned_to_product === product.name &&
      slugify(record.name) === itemSlug,
  );

  if (!item) return null;

  const list = catalog.subItemLists.find(
    (record) =>
      record.assigned_to_item === item.name &&
      slugify(record.name) === subItemListSlug,
  );

  if (!list) return null;

  const subItems = catalog.subItems.filter(
    (record) => record.assigned_to_sub_item_list === list.name,
  );

  // Sidebar "Categories": all Sub Item Lists under the same parent Item
  const siblingLists = catalog.subItemLists.filter(
    (record) => record.assigned_to_item === item.name,
  );

  // Sidebar "Series": only series actually used by this list's Sub Items
  const usedSeries = new Set<string>();
  for (const record of subItems) {
    if (record.assigned_to_series_number) {
      usedSeries.add(record.assigned_to_series_number);
    }
  }
  const series = catalog.series.filter((record) => usedSeries.has(record.name));

  return {
    product,
    item,
    list,
    items: subItems,
    siblingLists,
    series,
  };
}

// ============================================================
// INDIVIDUAL SUB ITEM PAGE DATA BY HIERARCHICAL PATH
// ============================================================

export async function getSubItemPageDataByPath(
  locale: Locale,
  categorySlug: string,
  itemSlug: string,
  subItemListSlug: string,
  subItemSlug: string,
) {
  const parent = await getSubItemListPageDataByPath(
    locale,
    categorySlug,
    itemSlug,
    subItemListSlug,
  );

  if (!parent) return null;

  const item = parent.items.find(
    (record) => slugify(record.sub_item_name || record.name) === subItemSlug,
  );

  if (!item) return null;

  const gallery = await getSubItemGallery(item.name);

  return {
    ...parent,

    parentItem: parent.item,

    item: gallery.length
      ? {
          ...item,
          sub_item_image: gallery,
        }
      : item,
  };
}
