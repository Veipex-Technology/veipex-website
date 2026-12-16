import "server-only";

import {
  erpFileUrl,
  getLocalizedList,
  isErpConfigured,
} from "@/lib/erpnext/client";

import type { Locale } from "@/lib/i18n/config";

import type {
  FrappeIconField,
  MenuNode,
  TechnologyCard,
} from "@/lib/content/types";

export type Technology = FrappeIconField & {
  name: string;
  title?: string | null;
  label?: string | null;

  technology_category: string | null;
  description: string | null;
  description_ar: string | null;
  technology_category_ar: string | null;

  image?: string | null;
  custom_image: string | null;

  // Page Header - Attach field from ERPNext
  custom_page_header: string | null;

  features?: TechnologyFeature[] | null;
};

export type TechnologyFeature = {
  title?: string | null;
  label?: string | null;
  feature?: string | null;
  description?: string | null;
};

export type TechnologyItem = FrappeIconField & {
  name: string;
  technology_item_name: string | null;
  custom_arabic_technology_item_name: string | null;
  assigned_to_technology_category: string | null;
  description: string | null;
  custom_arabic_description: string | null; // NEW
  custom_image: string | null;

  // Original ERPNext field (misspelled in ERPNext)
  image_of_teechnology_item: string | null;

  // Correct frontend property
  image_of_technology_item?: string | null;
};

const cache = {
  tags: ["technology"],
};

const fallbackHomeTechnologies: Record<Locale, TechnologyCard[]> = {
  en: [
    {
      slug: "business-applications",
      title: "Business Applications",
      description:
        "Modern ERP, CRM, and POS platforms that unify financials, supply chain, retail operations, and customer relationships.",
      icon: "chart",
      href: "/technologies/business-applications",
    },
    {
      slug: "cyber-security",
      title: "Cyber Security",
      description:
        "Multi-layered defense with next-generation firewalls, endpoint detection and response (EDR), and identity-driven access.",
      icon: "shield",
      href: "/technologies/cyber-security",
    },
    {
      slug: "unified-communications",
      title: "Unified Communications",
      description:
        "Enterprise-grade VoIP, cloud IP-PBX, and conference systems delivering crystal-clear voice and secure team collaboration.",
      icon: "phone",
      href: "/technologies/unified-communications",
    },
    {
      slug: "automation-ai",
      title: "Automation & AI",
      description:
        "Intelligent workflows, AI-assisted analytics, and data integration that remove friction and accelerate regional business growth.",
      icon: "sparkles",
      href: "/technologies/automation-ai",
    },
  ],

  ar: [
    {
      slug: "business-applications",
      title: "تطبيقات الأعمال",
      description:
        "منصات ERP و CRM ونقاط البيع الحديثة التي توحد الإدارة المالية وسلاسل الإمداد وعمليات التجزئة وإدارة علاقات العملاء.",
      icon: "chart",
      href: "/technologies/business-applications",
    },
    {
      slug: "cyber-security",
      title: "الأمن السيبراني",
      description:
        "دفاع متعدد الطبقات يشمل جدران الحماية المتقدمة وكشف التهديدات الطرفية (EDR) وإدارة الوصول المستندة إلى الهوية.",
      icon: "shield",
      href: "/technologies/cyber-security",
    },
    {
      slug: "unified-communications",
      title: "الاتصالات الموحدة",
      description:
        "حلول VoIP بمستوى المؤسسات ومقاسم IP-PBX سحابية وأنظمة مؤتمرات تمنحك اتصالاً صوتيًا فائق النقاء وتواصلاً آمنًا للفرق.",
      icon: "phone",
      href: "/technologies/unified-communications",
    },
    {
      slug: "automation-ai",
      title: "الأتمتة والذكاء الاصطناعي",
      description:
        "مسارات عمل ذكية وتحليلات مدعومة بالذكاء الاصطناعي وتكامل للبيانات يزيل التعقيد ويسرع نمو الأعمال الإقليمية.",
      icon: "sparkles",
      href: "/technologies/automation-ai",
    },
  ],
};

// =========================================================
// HOME TECHNOLOGIES
// =========================================================

export async function getHomeTechnologies(
  locale: Locale,
): Promise<TechnologyCard[]> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<Technology>(
        "Technology",
        locale,
        [
          "name",
          "technology_category",
          "technology_category_ar",
          "description_ar",
          "description",
          "custom_image",
          "custom_icon",
          "custom_page_header",
        ],
        { limit: 4 },
        cache,
      );

      if (records.length > 0) {
        return records.slice(0, 4).map((tech) => {
          const slug = tech.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

          return {
            slug,
            title:
              locale === "ar"
                ? tech.technology_category_ar ||
                  tech.technology_category ||
                  tech.name
                : tech.technology_category || tech.name,

            description:
              locale === "ar"
                ? tech.description_ar || tech.description || ""
                : tech.description || "",

            icon: tech.custom_icon || "chip",
            image: erpFileUrl(tech.custom_image),
            href: `/technologies/${slug}`,
          };
        });
      }
    } catch {
      // Use fallback data if ERPNext is unavailable.
    }
  }

  return fallbackHomeTechnologies[locale];
}

// =========================================================
// TECHNOLOGY CATALOG
// =========================================================

export async function getTechnologyCatalog(locale: Locale) {
  const [technologies, technologyItems] = await Promise.all([
    getLocalizedList<Technology>(
      "Technology",
      locale,
      [
        "name",
        "title",
        "label",
        "technology_category",
        "description",
        "description_ar",
        "technology_category_ar",
        "image",
        "custom_image",
        "custom_icon",
        "features",
        "custom_page_header",
      ],
      {},
      cache,
    ),

    getLocalizedList<TechnologyItem>(
      "Technology Item",
      locale,
      [
        "name",
        "technology_item_name",
        "custom_arabic_technology_item_name",
        "assigned_to_technology_category",
        "description",
        "custom_arabic_description", // NEW
        "custom_image",
        "custom_icon",
        "image_of_teechnology_item",
      ],
      {},
      cache,
    ),
  ]);

  // DEBUG: Check the actual ERPNext response
  console.log(
    "[TECHNOLOGY PAGE HEADER DEBUG]",
    technologies.map((technology) => ({
      name: technology.name,
      custom_page_header: technology.custom_page_header,
      custom_image: technology.custom_image,
    })),
  );

  const formattedTechnologies = technologies.map((technology) => ({
    ...technology,
    custom_page_header: technology.custom_page_header
      ? erpFileUrl(technology.custom_page_header)
      : null,
    custom_image: technology.custom_image
      ? erpFileUrl(technology.custom_image)
      : null,
    image: technology.image ? erpFileUrl(technology.image) : null,
  }));

  const formattedTechnologyItems = technologyItems.map((item) => ({
    ...item,

    custom_image: item.custom_image ? erpFileUrl(item.custom_image) : null,

    image_of_technology_item: item.image_of_teechnology_item
      ? erpFileUrl(item.image_of_teechnology_item)
      : null,
  }));

  return {
    technologies: formattedTechnologies,
    technologyItems: formattedTechnologyItems,
  };
}

// =========================================================
// TECHNOLOGY PAGE DATA
// =========================================================

export async function getTechnologyPageData(
  locale: Locale,
  technologySlug: string,
) {
  const catalog = await getTechnologyCatalog(locale);

  const technology = catalog.technologies.find((record) => {
    const slug = record.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    return slug === technologySlug;
  });

  if (!technology) return null;

  return {
    technology,
    items: catalog.technologyItems.filter(
      (item) => item.assigned_to_technology_category === technology.name,
    ),
  };
}

// =========================================================
// TECHNOLOGY MENU
// =========================================================

export async function getTechnologyMenuFromErp(
  locale: Locale,
): Promise<MenuNode[]> {
  const { technologies } = await getTechnologyCatalog(locale);

  return technologies.map((technology) => ({
    slug: technology.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),

    title:
      locale === "ar"
        ? technology.technology_category_ar ||
          technology.technology_category ||
          technology.name
        : technology.technology_category || technology.name,

    image: technology.custom_image,
    icon: technology.custom_icon,
  }));
}
