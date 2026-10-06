import "server-only";
import {
  erpFileUrl,
  getLocalizedList,
  isErpConfigured,
} from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { EventItem, FrappeIconField } from "@/lib/content/types";

type ERPEvent = FrappeIconField & {
  name: string;
  subject?: string;
  starts_on?: string;
  location?: string;
  description?: string;
  event_category?: string;
  cover_image?: string;
  mode?: string;
  event_mode?: string;
  venue?: string;
  content?: string;
  speakers?: string | string[];
  agenda?: string | string[];
  participating_companies?: string | string[];
  registration_status?: string;
  end_datetime?: string;
  ticket_types?: string | string[];
};

export type EventDetail = {
  slug: string;
  title: string;
  image: string | null;
  startsOn: string;
  endDatetime: string | null;
  mode: string;
  venue: string;
  description: string;
  speakers: string[];
  agenda: string[];
  participatingCompanies: string[];
  registrationStatus: string;
  ticketTypes: string[];
};

const listValue = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value ? value.split(/[\n,]/) : [])
    .map((item) => item.trim())
    .filter(Boolean);

export type UpcomingEvent = {
  slug: string;
  title: string;
  date: string;
  mode: string;
  description: string;
  image: string | null;
  href: string;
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
  return (await getEvents(locale)).slice(0, 3);
}

export async function getEvents(locale: Locale): Promise<EventItem[]> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<ERPEvent>(
        "Event",
        locale,
        [
          "name",
          "subject",
          "starts_on",
          "location",
          "description",
          "cover_image",
          "custom_icon",
        ],
        { limit: 0, orderBy: "starts_on desc" },
        { tags: ["events"] },
      );
      if (records.length > 0) {
        return records.map((rec) => ({
          slug: rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: rec.subject || rec.name,
          date: rec.starts_on || "",
          location: rec.location || "Regional Event",
          description: rec.description || "",
          image: erpFileUrl(rec.cover_image),
          icon: rec.custom_icon || "calendar",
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

export async function getUpcomingEvents(
  locale: Locale,
): Promise<UpcomingEvent[]> {
  const events = await getEvents(locale);
  return events.map((event) => ({
    slug: event.slug,
    title: event.title,
    date: event.date,
    mode: event.location?.toLowerCase().includes("virtual")
      ? "Online"
      : event.location?.toLowerCase().includes("online")
        ? "Online"
        : "In-Person",
    description: event.description,
    image: event.image || null,
    href: event.href,
  }));
}

export async function getEventDetail(
  locale: Locale,
  slug: string,
): Promise<EventDetail | null> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<ERPEvent>(
        "Event",
        locale,
        [
          "name",
          "subject",
          "starts_on",
          "location",
          "description",
          "cover_image",
          "mode",
          "event_mode",
          "venue",
          "content",
          "speakers",
          "agenda",
          "participating_companies",
          "registration_status",
          "end_datetime",
          "ticket_types",
          "custom_icon",
        ],
        { limit: 0 },
        { tags: ["events"] },
      );
      const record = records.find(
        (event) =>
          event.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slug,
      );
      if (record) {
        return {
          slug,
          title: record.subject || record.name,
          image: erpFileUrl(record.cover_image),
          startsOn: record.starts_on || "",
          endDatetime: record.end_datetime || null,
          mode: record.mode || record.event_mode || "In-Person",
          venue: record.venue || record.location || "",
          description: record.content || record.description || "",
          speakers: listValue(record.speakers),
          agenda: listValue(record.agenda),
          participatingCompanies: listValue(record.participating_companies),
          registrationStatus: record.registration_status || "open",
          ticketTypes: listValue(record.ticket_types),
        };
      }
    } catch {
      // Fall through to the local event-shaped fallback.
    }
  }

  const fallback = (await getEvents(locale)).find(
    (event) => event.slug === slug,
  );
  return fallback
    ? {
        slug,
        title: fallback.title,
        image: fallback.image || null,
        startsOn: fallback.date,
        endDatetime: null,
        mode: fallback.location.toLowerCase().includes("virtual")
          ? "Online"
          : "In-Person",
        venue: fallback.location,
        description: fallback.description,
        speakers: [],
        agenda: [],
        participatingCompanies: [],
        registrationStatus: "open",
        ticketTypes: [],
      }
    : null;
}

export async function registerForEvent(input: {
  event: string;
  name: string;
  email: string;
  phone: string;
  ticketType?: string;
}) {
  const proxyUrl = process.env.BUZZ_PROXY_URL;
  if (proxyUrl) {
    const response = await fetch(
      `${proxyUrl.replace(/\/$/, "")}/events/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        cache: "no-store",
      },
    );
    if (!response.ok) throw new Error("event-registration-failed");
    return (await response.json()) as {
      confirmation?: string;
      ticket?: string;
    };
  }

  return { confirmation: `Registration received for ${input.event}.` };
}
