import "server-only";
import {
  erpFileUrl,
  erpFileUrls,
  getDoc,
  getList,
  getLocalizedList,
  isErpConfigured,
} from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { EventItem } from "@/lib/content/types";

// ---------------------------------------------
// ERPNext Event Types
// ---------------------------------------------

type ERPEvent = {
  name: string;
  event_title?: string;
  arabic_event_title?: string;
  creator?: string;
  route?: string;
  read_time?: number;
  published_on?: string;
  location?: string;
  event_intro?: string;
  arabic_event_intro?: string;
  content_type?: "Markdown" | "Rich Text" | "HTML";
  content?: string;
  arabic_content?: string;
  content_markdown?: string;
  content_html?: string;
  // List queries return null for this field; the full document has the rows
  gallery?: unknown;
  cover_of_card?: string;
  page_header?: string;
  event_highlights?: string;
  arabic_event_highlight?: string;
  mode?: string;
};

type EventField =
  | "name"
  | "event_title"
  | "arabic_event_title"
  | "creator"
  | "route"
  | "read_time"
  | "published_on"
  | "location"
  | "event_intro"
  | "arabic_event_intro"
  | "content_type"
  | "content"
  | "arabic_content"
  | "content_markdown"
  | "content_html"
  | "gallery"
  | "cover_of_card"
  | "page_header"
  | "event_highlights"
  | "arabic_event_highlight"
  | "mode";

export type EventDetail = {
  slug: string;
  title: string;
  creator: string;
  readTime: number | null;
  publishedOn: string;
  location: string;
  intro: string;
  contentType: string;
  content: string;
  contentMarkdown: string;
  contentHtml: string;
  gallery: string[];
  image: string | null;
  pageHeader: string | null;
  highlights: string;
  mode: string;
};

type EventListItem = EventItem & { mode: string };

export type UpcomingEvent = {
  slug: string;
  title: string;
  date: string;
  mode: string;
  description: string;
  image: string | null;
  href: string;
};

// ---------------------------------------------
// Helpers
// ---------------------------------------------

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Accepts child-table rows, a JSON string, or a list of file paths
const getGallery = (value?: unknown): string[] => erpFileUrls(value);

const getImageUrl = (value?: string): string | null => {
  const url = value?.trim();

  return url ? erpFileUrl(url) || null : null;
};

// An empty rich text editor can still save markup such as <p><br></p>
const hasContent = (value?: string): value is string =>
  !!value &&
  (/<(img|video|iframe|table)\b/i.test(value) ||
    value.replace(/<[^>]*>|&nbsp;/g, "").trim().length > 0);

// For Arabic, use the Arabic fields and fall back to English when empty
const localizeEvent = (record: ERPEvent, locale: Locale): ERPEvent => {
  if (locale !== "ar") return record;

  const localized: ERPEvent = {
    ...record,
    event_title: record.arabic_event_title?.trim() || record.event_title,
    event_intro: record.arabic_event_intro?.trim() || record.event_intro,
  };

  if (hasContent(record.arabic_content)) {
    // Replace every content variant so no English version is picked up
    localized.content = record.arabic_content;
    localized.content_markdown =
      record.content_type === "Markdown" ? record.arabic_content : "";
    localized.content_html =
      record.content_type === "HTML" ? record.arabic_content : "";
  }

  if (hasContent(record.arabic_event_highlight)) {
    localized.event_highlights = record.arabic_event_highlight;
  }

  return localized;
};

const getEventContent = (record: ERPEvent): string => {
  switch (record.content_type) {
    case "Markdown":
      return record.content_markdown || record.content || "";

    case "HTML":
      return record.content_html || record.content || "";

    case "Rich Text":
    default:
      return record.content || "";
  }
};

// ---------------------------------------------
// ERPNext Fields
// ---------------------------------------------

const eventFields: EventField[] = [
  "name",
  "event_title",
  "arabic_event_title",
  "creator",
  "route",
  "read_time",
  "published_on",
  "location",
  "event_intro",
  "arabic_event_intro",
  "content_type",
  "content",
  "arabic_content",
  "content_markdown",
  "content_html",
  "gallery",
  "cover_of_card",
  "page_header",
  "event_highlights",
  "arabic_event_highlight",
  "mode",
];

// ---------------------------------------------
// Fetch Events from ERPNext
// ---------------------------------------------

async function fetchEvents(locale: Locale): Promise<ERPEvent[]> {
  return getLocalizedList<ERPEvent>("Website-Event", locale, eventFields, {
    orderBy: "published_on desc",
  });
}

// ---------------------------------------------
// Latest Events
// ---------------------------------------------

export async function getLatestEvents(
  locale: Locale,
): Promise<EventListItem[]> {
  return (await getEvents(locale)).slice(0, 3);
}

// ---------------------------------------------
// Get Events
// ---------------------------------------------

export async function getEvents(locale: Locale): Promise<EventListItem[]> {
  console.log("========== EVENTS DEBUG ==========");
  console.log("Locale:", locale);
  console.log("ERP Configured:", isErpConfigured());

  if (!isErpConfigured()) {
    console.error("ERROR: ERPNext is not configured!");
    return [];
  }

  try {
    const records = await fetchEvents(locale);

    console.log("ERPNext Events Records:", records);
    console.log("Number of Events:", records.length);

    return records.map((rawRecord) => {
      const record = localizeEvent(rawRecord, locale);
      const images = getGallery(record.gallery);
      const slug = record.route?.trim() || slugify(record.name);

      return {
        slug,
        title: record.event_title || record.name,
        date: record.published_on || "",
        location: record.location || "",
        mode: record.mode?.trim() || "",
        description: record.event_intro || "",
        image: getImageUrl(record.cover_of_card) || images[0] || null,
        icon: "calendar",
        badge: "Event",
        href: `/events/${encodeURIComponent(slug)}`,
      };
    });
  } catch (error) {
    console.error("========== ERP EVENTS ERROR ==========");
    console.error(error);
    return [];
  }
}

// ---------------------------------------------
// Upcoming Events
// ---------------------------------------------

export async function getUpcomingEvents(
  locale: Locale,
): Promise<UpcomingEvent[]> {
  const events = await getEvents(locale);

  return events.map((event) => ({
    slug: event.slug,
    title: event.title,
    date: event.date,
    mode:
      event.mode ||
      (/virtual|online/i.test(event.location || "") ? "Online" : "In-Person"),
    description: event.description,
    image: event.image || null,
    href: event.href,
  }));
}

// ---------------------------------------------
// Event Details
// ---------------------------------------------

export async function getEventDetail(
  locale: Locale,
  slug: string,
): Promise<EventDetail | null> {
  if (isErpConfigured()) {
    try {
      const records = await fetchEvents(locale);

      const match = records.find((event) => {
        const eventSlug = event.route?.trim() || slugify(event.name);

        return eventSlug === slug || slugify(event.name) === slug;
      });

      if (match) {
        const record = localizeEvent(match, locale);

        // Child tables (the gallery rows) are not returned by list queries,
        // so read the full document for the gallery.
        let galleryValue: unknown = record.gallery;

        try {
          const doc = await getDoc<{ gallery?: unknown }>(
            "Website-Event",
            record.name,
          );

          galleryValue = doc.gallery ?? galleryValue;
        } catch (error) {
          console.error("Failed to fetch event gallery:", error);
        }

        let gallery = getGallery(galleryValue);

        // Fallback: images attached to this event's "gallery" field as File records
        if (gallery.length === 0) {
          try {
            const files = await getList<{ file_url?: string | null }>("File", {
              fields: ["file_url"],
              filters: [
                ["attached_to_doctype", "=", "Website-Event"],
                ["attached_to_name", "=", record.name],
                ["attached_to_field", "=", "gallery"],
              ],
              orderBy: "creation asc",
              limit: 50,
            });

            gallery = getGallery(files.map((file) => file.file_url));
          } catch (error) {
            console.error("Failed to fetch gallery files:", error);
          }
        }

        console.log("[event gallery]", {
          event: record.name,
          docGallery: JSON.stringify(galleryValue)?.slice(0, 300),
          urls: gallery,
        });

        if (
          Array.isArray(galleryValue) &&
          galleryValue.length > 0 &&
          gallery.length === 0
        ) {
          console.warn(
            "Gallery rows found but no image field matched. First row:",
            galleryValue[0],
          );
        }

        return {
          slug: record.route?.trim() || slugify(record.name),
          title: record.event_title || record.name,
          creator: record.creator || "",
          readTime: record.read_time ?? null,
          publishedOn: record.published_on || "",
          location: record.location || "",
          intro: record.event_intro || "",
          contentType: record.content_type || "Rich Text",
          content: getEventContent(record),
          contentMarkdown: record.content_markdown || "",
          contentHtml: record.content_html || "",
          gallery,
          image: getImageUrl(record.cover_of_card) || gallery[0] || null,
          pageHeader: getImageUrl(record.page_header),
          highlights: record.event_highlights || "",
          mode: record.mode?.trim() || "",
        };
      }
    } catch (error) {
      console.error("Failed to fetch event detail:", error);
    }
  }

  const fallback = (await getEvents(locale)).find(
    (event) => event.slug === slug,
  );

  return fallback
    ? {
        slug: fallback.slug,
        title: fallback.title,
        creator: "",
        readTime: null,
        publishedOn: fallback.date,
        location: fallback.location,
        intro: fallback.description,
        contentType: "Rich Text",
        content: fallback.description,
        contentMarkdown: "",
        contentHtml: "",
        gallery: fallback.image ? [fallback.image] : [],
        image: fallback.image || null,
        pageHeader: null,
        highlights: "",
        mode: fallback.mode,
      }
    : null;
}

// ---------------------------------------------
// Raw ERPNext Events (GET API)
// ---------------------------------------------

export async function getRawEvents(locale: Locale): Promise<ERPEvent[]> {
  if (!isErpConfigured()) {
    throw new Error("ERPNext is not configured.");
  }

  return fetchEvents(locale);
}
