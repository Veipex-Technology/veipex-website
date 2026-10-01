import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { EventItem } from "@/lib/content/types";

type ERPEvent = {
  name: string;
  subject?: string;
  starts_on?: string;
  location?: string;
  description?: string;
  event_category?: string;
  cover_image?: string;
};

const fallbackEvents: Record<Locale, EventItem[]> = {
  en: [
    {
      slug: "gitex-global-2026",
      title: "GITEX Global 2026: Regional Tech Convergence",
      date: "Oct 14-18, 2026",
      location: "Dubai World Trade Centre",
      description:
        "Join Veipex and our global vendor partners showcasing next-generation cybersecurity, enterprise VoIP and AI automation.",
      badge: "Upcoming",
      icon: "calendar",
      href: "/events/gitex-global-2026",
    },
    {
      slug: "ciso-summit-riyadh",
      title: "CISO Executive Cyber Summit",
      date: "Nov 04, 2026",
      location: "Riyadh, Saudi Arabia",
      description:
        "An exclusive gathering of regional security leaders discussing zero-trust architecture and regulatory compliance.",
      badge: "Conference",
      icon: "shield",
      href: "/events/ciso-summit-riyadh",
    },
    {
      slug: "erpnext-partner-day",
      title: "ERP & Digital Business Automation Day",
      date: "Dec 02, 2026",
      location: "Abu Dhabi & Virtual",
      description:
        "Hands-on enablement for regional resellers exploring integrated ERP, CRM and automated workflows.",
      badge: "Workshop",
      icon: "chart",
      href: "/events/erpnext-partner-day",
    },
  ],
  ar: [
    {
      slug: "gitex-global-2026",
      title: "جيتكس جلوبال 2026: ملتقى التكنولوجيا الإقليمي",
      date: "14-18 أكتوبر 2026",
      location: "مركز دبي التجاري العالمي",
      description:
        "انضم إلى فايبيكس وشركائنا العالميين لاستعراض الجيل القادم من حلول الأمن السيبراني والاتصالات الموحدة وأتمتة الذكاء الاصطناعي.",
      badge: "قادم",
      icon: "calendar",
      href: "/events/gitex-global-2026",
    },
    {
      slug: "ciso-summit-riyadh",
      title: "قمة الرؤساء التنفيذيين للأمن السيبراني",
      date: "04 نوفمبر 2026",
      location: "الرياض، المملكة العربية السعودية",
      description:
        "لقاء حصري لقادة الأمن الإقليميين لمناقشة بنية الثقة الصفرية والامتثال للتشريعات واللوائح.",
      badge: "مؤتمر",
      icon: "shield",
      href: "/events/ciso-summit-riyadh",
    },
    {
      slug: "erpnext-partner-day",
      title: "يوم أتمتة الأعمال وأنظمة تخطيط الموارد ERP",
      date: "02 ديسمبر 2026",
      location: "أبوظبي وبث افتراضي",
      description:
        "ورشة عمل تدريبية للموزعين والشركاء لاستكشاف تكامل أنظمة ERP وإدارة علاقات العملاء وسير العمل المؤتمت.",
      badge: "ورشة عمل",
      icon: "chart",
      href: "/events/erpnext-partner-day",
    },
  ],
};

export async function getLatestEvents(locale: Locale): Promise<EventItem[]> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<ERPEvent>(
        "Event",
        locale,
        ["name", "subject", "starts_on", "location", "description"],
        { limit: 3, orderBy: "starts_on desc" },
        { tags: ["events"] },
      );
      if (records.length > 0) {
        return records.map((rec) => ({
          slug: rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: rec.subject || rec.name,
          date: rec.starts_on || "",
          location: rec.location || "Regional Event",
          description: rec.description || "",
          image: rec.cover_image || null,
          icon: "calendar",
          badge: "Event",
          href: `/events/${encodeURIComponent(rec.name)}`,
        }));
      }
    } catch {
      // Fallback
    }
  }

  return fallbackEvents[locale];
}
