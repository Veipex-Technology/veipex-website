import { getFrappeDocuments, type FrappeDocument } from "./frappe";

import { getCompanyKnowledge } from "./company";

export interface KnowledgeRecord {
  doctype: string;
  name: string;
  title: string;
  content: string;
  route?: string;
}

const DEFAULT_DOCTYPES = [
  "Products",
  "Items",
  "Sub Item List",
  "Sub Item",
  "Services",
  "Technology",
  "Technology Item",
  "Partners",
  "Veipex-Partner Category",
  "FAQS",
];

// Only fields approved for public chatbot answers.
const SAFE_FIELDS = new Set([
  "name",
  "title",
  "custom_title",
  "product_name",
  "product_title",
  "item_name",
  "item_title",
  "sub_item_name",
  "service_name",
  "technology_name",
  "technology_item_name",
  "partner_name",
  "partner_category",
  "assigned_to_category",
  "category",

  "description",
  "short_description",
  "long_description",
  "product_description",
  "service_description",
  "technology_description",
  "item_description",
  "sub_item_description",
  "information",
  "content",

  "answer",
  "question",
  "faq_question",
  "faq_answer",

  "features",
  "benefits",
  "specifications",
  "applications",

  "website",
  "url",
  "route",
  "en_slug",

  "image",
  "image_en",
  "logo",

  "published",
  "is_published",
  "creation",
  "modified",
]);

function getDoctypes(): string[] {
  const configured = process.env.CHATBOT_DOCTYPES;

  if (!configured) return DEFAULT_DOCTYPES;

  return [
    ...new Set(
      configured
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function isPublicRecord(doc: FrappeDocument): boolean {
  if (
    doc.published === false ||
    doc.published === 0 ||
    doc.is_published === false ||
    doc.is_published === 0
  ) {
    return false;
  }

  if (doc.docstatus === 2) return false;

  return true;
}

function cleanRecord(doc: FrappeDocument): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(doc)) {
    if (!SAFE_FIELDS.has(key)) continue;
    if (value === null || value === undefined) continue;

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      const text = String(value).trim();

      if (text) {
        result[key] = text.slice(0, 5000);
      }
    } else if (
      Array.isArray(value) &&
      value.every(
        (item) => typeof item === "string" || typeof item === "number",
      )
    ) {
      result[key] = value.join(", ").slice(0, 3000);
    }
  }

  return result;
}

function recordToKnowledge(
  doctype: string,
  doc: FrappeDocument,
): KnowledgeRecord | null {
  if (!isPublicRecord(doc)) return null;

  const clean = cleanRecord(doc);

  const title =
    clean.title ||
    clean.custom_title ||
    clean.product_name ||
    clean.product_title ||
    clean.item_name ||
    clean.item_title ||
    clean.sub_item_name ||
    clean.service_name ||
    clean.technology_name ||
    clean.technology_item_name ||
    clean.partner_name ||
    clean.name;

  if (!title || !doc.name) return null;

  const content = Object.entries(clean)
    .filter(([key]) => key !== "name")
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");

  return {
    doctype,
    name: doc.name,
    title,
    content: content || `Record type: ${doctype}`,
    route: clean.route || clean.en_slug,
  };
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "what",
  "does",
  "the",
  "offer",
  "offers",
  "tell",
  "about",
  "please",
  "show",
  "me",
  "can",
  "you",
  "veipex",
  "your",
  "our",
  "is",
  "are",
  "for",
  "and",
  "with",
  "من",
  "في",
  "عن",
  "ما",
  "ماذا",
  "هل",
  "كيف",
  "ماهي",
  "هي",
  "الشركة",
  "لو",
  "سمحت",
]);

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

const INTENTS: Record<string, string[]> = {
  "Company Information": [
    "veipex",
    "company",
    "introduction",
    "overview",
    "business",
    "mission",
    "vision",
    "history",
    "who",
    "من نحن",
    "الشركة",
    "عن الشركة",
    "رؤية",
    "رسالة",
  ],

  Products: [
    "product",
    "products",
    "catalog",
    "catalogue",
    "منتج",
    "منتجات",
    "المنتجات",
  ],

  Items: ["item", "items", "منتجات", "اصناف", "عناصر"],

  "Sub Item List": ["subitem", "subitems", "subcategory", "تفاصيل"],

  "Sub Item": ["subitem", "subitems", "تفاصيل"],

  Services: ["service", "services", "خدمة", "خدمات", "الخدمات"],

  Technology: ["technology", "technologies", "tech", "تكنولوجيا", "تقنيات"],

  "Technology Item": [
    "technology",
    "technologies",
    "technologyitem",
    "technologyitems",
    "تقنيات",
  ],

  Partners: ["partner", "partners", "partnership", "شريك", "شركاء", "الشركاء"],

  "Veipex-Partner Category": ["partner", "partners", "category", "شركاء"],

  FAQS: ["faq", "faqs", "question", "questions", "سؤال", "اسئلة"],
};

function scoreRecord(
  question: string,
  questionTokens: string[],
  record: KnowledgeRecord,
): number {
  const titleTokens = new Set(tokenize(record.title));
  const contentTokens = new Set(tokenize(record.content));
  const doctypeTokens = new Set(tokenize(record.doctype));

  let score = 0;

  for (const token of questionTokens) {
    if (titleTokens.has(token)) {
      score += 8;
    } else if (contentTokens.has(token)) {
      score += 2;
    } else if (doctypeTokens.has(token)) {
      score += 1;
    }
  }

  const normalizedQuestion = normalize(question);
  const categoryWords = INTENTS[record.doctype] || [];

  const matchesIntent = categoryWords.some((word) => {
    const normalizedWord = normalize(word);

    return normalizedQuestion.includes(normalizedWord);
  });

  if (matchesIntent) {
    score += 15;
  }

  return score;
}

function isBroadQuestion(question: string): boolean {
  const normalized = normalize(question);

  const broadTerms = [
    "all",
    "available",
    "list",
    "show me",
    "what do you offer",
    "what does veipex offer",
    "products",
    "services",
    "technologies",
    "partners",
    "vendors",
    "الكل",
    "جميع",
    "كل",
    "منتجات",
    "خدمات",
    "تقنيات",
    "شركاء",
  ];

  return broadTerms.some((term) => normalized.includes(normalize(term)));
}

export async function searchVeipexKnowledge(
  question: string,
): Promise<KnowledgeRecord[]> {
  const doctypes = getDoctypes();

  const limit = Math.min(
    100,
    Math.max(1, Number(process.env.CHATBOT_MAX_RECORDS_PER_DOCTYPE) || 50),
  );

  const questionTokens = tokenize(question);

  // Retrieve all configured CMS DocTypes.
  const results = await Promise.allSettled(
    doctypes.map(async (doctype) => {
      const documents = await getFrappeDocuments(doctype, limit);

      console.info(
        `[Veipex Chatbot] ${doctype}: ${documents.length} documents retrieved`,
      );

      return documents
        .map((doc) => recordToKnowledge(doctype, doc))
        .filter((record): record is KnowledgeRecord => record !== null);
    }),
  );

  const records: KnowledgeRecord[] = [];

  const failedDoctypes: string[] = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      records.push(...result.value);
    } else {
      failedDoctypes.push(doctypes[index]);

      console.error(
        `[Veipex Chatbot] Failed to retrieve ${doctypes[index]}:`,
        result.reason,
      );
    }
  });

  // Add static company information.
  // This does not require any ERPNext DocType.
  const companyRecords = getCompanyKnowledge();

  records.push(...companyRecords);

  console.info(`[Veipex Chatbot] Total knowledge records: ${records.length}`);

  console.info(
    `[Veipex Chatbot] Failed DocTypes: ${
      failedDoctypes.length ? failedDoctypes.join(", ") : "None"
    }`,
  );

  // If all CMS requests failed, company information
  // can still be used for company-related questions.
  if (
    records.length === companyRecords.length &&
    failedDoctypes.length === doctypes.length &&
    !companyRecords.some((record) =>
      scoreRecord(question, questionTokens, record),
    )
  ) {
    throw new Error(
      `Unable to retrieve CMS records. Failed DocTypes: ${failedDoctypes.join(", ")}`,
    );
  }

  const scoredRecords = records
    .map((record) => ({
      record,
      score: scoreRecord(question, questionTokens, record),
    }))
    .sort((a, b) => b.score - a.score);

  const matched = scoredRecords.filter((item) => item.score > 0);

  // Broad category questions should retrieve
  // records across their relevant category.
  if (isBroadQuestion(question)) {
    return matched.slice(0, 20).map((item) => item.record);
  }

  // If no exact match exists, return the best available
  // records instead of always sending empty knowledge.
  if (matched.length === 0) {
    return scoredRecords.slice(0, 12).map((item) => item.record);
  }

  return matched.slice(0, 15).map((item) => item.record);
}
