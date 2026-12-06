import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type {
  FrappeIconField,
  MenuNode,
  ServiceCard,
} from "@/lib/content/types";

export type Service = FrappeIconField & {
  name: string;
  service_name_ar: string | null;
  service_description_ar: string | null;
  service_name: string | null;
  service_description: string | null;
  custom_image: string | null;
};

const fallbackHomeServices: Record<Locale, ServiceCard[]> = {
  en: [
    {
      slug: "consulting",
      title: "Technology Architecture & Consulting",
      description:
        "Strategic IT advisory, infrastructure audits, and cybersecurity posture assessments to align technology with your enterprise goals.",
      icon: "sparkles",
      href: "/services#consulting",
    },
    {
      slug: "implementation",
      title: "Implementation & Systems Integration",
      description:
        "Turnkey deployment of IP-PBX, ERP, firewalls, and networking hardware with minimal disruption to ongoing operations.",
      icon: "layers",
      href: "/services#implementation",
    },
    {
      slug: "custom-development",
      title: "Custom Web, Mobile & ERP Solutions",
      description:
        "Bespoke application development, Frappe/ERPNext custom apps, and automated API connectors designed for regional enterprise requirements.",
      icon: "code",
      href: "/services#custom-development",
    },
    {
      slug: "training",
      title: "Technical Training & Partner Enablement",
      description:
        "Comprehensive certification preparation, administrator workshops, and sales enablement tailored for resellers and IT teams.",
      icon: "graduation",
      href: "/services#training",
    },
    {
      slug: "technical-support",
      title: "24/7 SLA-Backed Technical Support",
      description:
        "Responsive bilingual support in English and Arabic, with tiered escalation paths and dedicated vendor support bridges.",
      icon: "support",
      href: "/services#technical-support",
    },
    {
      slug: "managed-services",
      title: "Managed Infrastructure & NOC Monitoring",
      description:
        "Proactive health checks, firmware patch management, and round-the-clock telemetry across critical communication and security nodes.",
      icon: "wrench",
      href: "/services#managed-services",
    },
  ],
  ar: [
    {
      slug: "consulting",
      title: "الاستشارات وبنية التكنولوجيا",
      description:
        "استشارات استراتيجية لتقنية المعلومات وتدقيق البنية التحتية وتقييم الموقف السيبراني لتتطابق التقنية مع أهداف مؤسستك.",
      icon: "sparkles",
      href: "/services#consulting",
    },
    {
      slug: "implementation",
      title: "التنفيذ وتكامل الأنظمة",
      description:
        "تشغيل متكامل لمقاسم IP-PBX وأنظمة ERP وجدران الحماية والشبكات مع ضمان استمرارية الأعمال دون انقطاع.",
      icon: "layers",
      href: "/services#implementation",
    },
    {
      slug: "custom-development",
      title: "تطوير التطبيقات وتخصيص أنظمة ERP",
      description:
        "تطوير مخصص لتطبيقات الويب والجوال وتطبيقات مخصصة على منصة Frappe/ERPNext وربط واجهات API تلائم متطلبات السوق الإقليمي.",
      icon: "code",
      href: "/services#custom-development",
    },
    {
      slug: "training",
      title: "التدريب التقني وتمكين الشركاء",
      description:
        "برامج إعداد للشهادات المعتمدة وورش عمل للمسؤولين التقنيين وتمكين فرق المبيعات لدى الموزعين والشركاء.",
      icon: "graduation",
      href: "/services#training",
    },
    {
      slug: "technical-support",
      title: "دعم فني على مدار الساعة وفق اتفاقيات SLA",
      description:
        "دعم فني سريع الاستجابة باللغتين العربية والإنجليزية مع مسارات تصعيد واضحة وجسور تواصل مباشرة مع الشركات المصنعة.",
      icon: "support",
      href: "/services#technical-support",
    },
    {
      slug: "managed-services",
      title: "الخدمات المُدارة ومراقبة الشبكات NOC",
      description:
        "متابعة استباقية وتحديثات أمنية منتظمة ومراقبة مستمرة على مدار الساعة لكافة نقاط الاتصال والأمن السيبراني الحساسة.",
      icon: "wrench",
      href: "/services#managed-services",
    },
  ],
};

export async function getHomeServices(locale: Locale): Promise<ServiceCard[]> {
  if (isErpConfigured()) {
    try {
      const records = await getServices(locale);
      if (records.length > 0) {
        return records.map((s) => {
          const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          return {
            slug,
            title:
              locale === "ar"
                ? s.service_name_ar || s.service_name || s.name
                : s.service_name || s.name,
            description:
              locale === "ar"
                ? s.service_description_ar || s.service_description || ""
                : s.service_description || "",
            icon: s.custom_icon || "sparkles",
            image: s.custom_image,
            href: `/services#${slug}`,
          };
        });
      }
    } catch {
      // Fallback
    }
  }

  return fallbackHomeServices[locale];
}

export const getServices = (locale: Locale) =>
  getLocalizedList<Service>(
    "Services",
    locale,
    [
      "name",
      "service_name",
      "service_name_ar",
      "service_description_ar",
      "service_description",
      "custom_image",
      "custom_icon",
    ],
    {},
    {
      tags: ["services"],
    },
  );

export async function getServiceMenuFromErp(
  locale: Locale,
): Promise<MenuNode[]> {
  const services = await getServices(locale);
  return services.map((service) => ({
    slug: service.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title: service.service_name || service.name,
    image: service.custom_image,
    icon: service.custom_icon,
  }));
}
