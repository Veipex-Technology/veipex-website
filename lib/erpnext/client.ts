import "server-only";
import type { Locale } from "@/lib/i18n/config";
import { localizeDoc } from "./localize";

const DEFAULT_REVALIDATE_SECONDS = 300;

type QueryValue = string | number | boolean | undefined | null;

export type ErpFetchOptions = {
  /** Seconds to cache the response (false = indefinitely). Defaults to 5 minutes. */
  revalidate?: number | false;
  /** Extra cache tags, for on-demand revalidation via revalidateTag() (e.g. from an ERPNext webhook). */
  tags?: string[];
};

export class ErpError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "ErpError";
  }
}

function getConfig() {
  const url = process.env.ERPNEXT_URL?.replace(/\/$/, "");
  const apiKey = process.env.ERPNEXT_API_KEY;
  const apiSecret = process.env.ERPNEXT_API_SECRET;
  if (!url || !apiKey || !apiSecret) return null;
  return { url, apiKey, apiSecret, siteName: process.env.ERPNEXT_SITE_NAME };
}

export const isErpConfigured = () => getConfig() !== null;

type RequestOptions = ErpFetchOptions & {
  method?: "GET" | "POST" | "PUT";
  query?: Record<string, QueryValue>;
  body?: unknown;
};

async function erpFetch<T>(
  path: string,
  {
    method = "GET",
    query = {},
    body,
    revalidate = DEFAULT_REVALIDATE_SECONDS,
    tags = [],
  }: RequestOptions = {},
): Promise<T> {
  const config = getConfig();
  if (!config)
    throw new ErpError(
      "ERPNext is not configured (ERPNEXT_URL / ERPNEXT_API_KEY / ERPNEXT_API_SECRET).",
    );

  const url = new URL(`${config.url}${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `token ${config.apiKey}:${config.apiSecret}`,
  };
  if (config.siteName) headers["X-Frappe-Site-Name"] = config.siteName;

  const isFormData = body instanceof FormData;
  if (body !== undefined && !isFormData)
    headers["Content-Type"] = "application/json";

  const response = await fetch(url, {
    method,
    headers,
    body:
      body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    ...(method === "GET"
      ? { next: { revalidate, tags: ["erpnext", ...tags] } }
      : { cache: "no-store" as const }),
  });

  if (!response.ok) {
    // Details stay in server logs; callers should return a generic message to clients
    const detail = await response.text().catch(() => "");
    console.error(
      `[erpnext] ${method} ${path} -> ${response.status}`,
      detail.slice(0, 2000),
    );
    throw new ErpError(
      `ERPNext responded ${response.status} for ${method} ${path}`,
      response.status,
    );
  }
  return (await response.json()) as T;
}

const resourcePath = (doctype: string, name?: string) =>
  `/api/resource/${encodeURIComponent(doctype)}${name ? `/${encodeURIComponent(name)}` : ""}`;

/** Calls a whitelisted method in the custom Frappe app (`/api/method/<dotted.path>`) and returns its `message`. */
export async function callMethod<T>(
  method: string,
  params: Record<string, QueryValue> = {},
  options: ErpFetchOptions = {},
): Promise<T> {
  const json = await erpFetch<{ message: T }>(`/api/method/${method}`, {
    ...options,
    query: params,
  });
  return json.message;
}

/** Calls a whitelisted method with a JSON POST body. */
export async function callMethodPost<T>(
  method: string,
  body: Record<string, unknown>,
  options: ErpFetchOptions = {},
): Promise<T> {
  const json = await erpFetch<{ message: T }>(`/api/method/${method}`, {
    ...options,
    method: "POST",
    body,
  });
  return json.message;
}

/** Reads a DocType list through the standard REST resource API. */
export async function getList<T>(
  doctype: string,
  {
    fields = ["name"],
    filters,
    orderBy,
    limit = 100,
  }: {
    fields?: string[];
    filters?: unknown[];
    orderBy?: string;
    limit?: number;
  } = {},
  options: ErpFetchOptions = {},
): Promise<T[]> {
  const json = await erpFetch<{ data?: T[] }>(resourcePath(doctype), {
    ...options,
    query: {
      fields: JSON.stringify(fields),
      filters: filters ? JSON.stringify(filters) : undefined,
      order_by: orderBy,
      limit_page_length: limit,
    },
  });
  return json.data ?? [];
}

/**
 * Reads a DocType list and resolves `<field>` / `<field>_ar` pairs for the locale.
 * Fetches all columns so `_ar` fields are picked up automatically once added in ERPNext,
 * then returns only the requested fields.
 */
export async function getLocalizedList<T>(
  doctype: string,
  locale: Locale,
  fields: (keyof T & string)[],
  query: { filters?: unknown[]; orderBy?: string; limit?: number } = {},
  options: ErpFetchOptions = {},
): Promise<T[]> {
  const rows = await getList<Record<string, unknown>>(
    doctype,
    { ...query, fields: ["*"] },
    options,
  );
  return rows.map((row) => pick<T>(localizeDoc(row, locale), fields));
}

/** Reads one document, including child tables (not returned by list queries). */
export async function getDoc<T>(
  doctype: string,
  name: string,
  options: ErpFetchOptions = {},
): Promise<T> {
  const json = await erpFetch<{ data: T }>(
    resourcePath(doctype, name),
    options,
  );
  return json.data;
}

export async function createDoc<T>(
  doctype: string,
  data: Record<string, unknown>,
): Promise<T> {
  const json = await erpFetch<{ data: T }>(resourcePath(doctype), {
    method: "POST",
    body: data,
  });
  return json.data;
}

export async function updateDoc<T>(
  doctype: string,
  name: string,
  data: Record<string, unknown>,
): Promise<T> {
  const json = await erpFetch<{ data: T }>(resourcePath(doctype, name), {
    method: "PUT",
    body: data,
  });
  return json.data;
}

/** Uploads a file, optionally attaching it to a document. Returns the stored file URL. */
export async function uploadFile(
  file: File,
  {
    doctype,
    docname,
    fieldname,
    isPrivate = true,
  }: {
    doctype?: string;
    docname?: string;
    fieldname?: string;
    isPrivate?: boolean;
  } = {},
): Promise<string | undefined> {
  const form = new FormData();
  form.append("file", file, file.name);
  form.append("is_private", isPrivate ? "1" : "0");
  if (doctype) form.append("doctype", doctype);
  if (docname) form.append("docname", docname);
  if (fieldname) form.append("fieldname", fieldname);

  const json = await erpFetch<{ message?: { file_url?: string } }>(
    "/api/method/upload_file",
    {
      method: "POST",
      body: form,
    },
  );
  return json.message?.file_url;
}

function pick<T>(source: Record<string, unknown>, keys: string[]): T {
  return Object.fromEntries(keys.map((key) => [key, source[key] ?? null])) as T;
}

type ErpAttachment = {
  file_url?: string | null;
  url?: string | null;
  image?: string | null;
  attachment?: string | null;
};

/** Normalizes Frappe Attach/Attachment Gallery values into file paths. */
function attachmentPaths(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.flatMap(attachmentPaths);

  if (typeof value === "object") {
    const a = value as ErpAttachment;
    return attachmentPaths(a.file_url ?? a.url ?? a.image ?? a.attachment);
  }
  if (typeof value !== "string") return [];

  const text = value.trim();
  if (!text) return [];

  // JSON string: '["/files/a.png"]' or '[{"file_url":"/files/a.png"}]'
  if (text.startsWith("[") || text.startsWith("{")) {
    try {
      return attachmentPaths(JSON.parse(text));
    } catch {
      // not valid JSON, fall through
    }
  }

  // Newline / semicolon separated, or commas followed by a new path
  // (avoids breaking file names that contain a comma)
  return text
    .split(/[\n;]+|,\s*(?=\/|https?:\/\/)/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Encodes spaces/special characters without double-encoding. */
function safeEncodePath(path: string): string {
  try {
    return encodeURI(decodeURI(path));
  } catch {
    return encodeURI(path);
  }
}

/** Turns an ERPNext file path into an absolute URL served by the Frappe site. */
export function erpFileUrl(path?: unknown): string | null {
  const [filePath] = attachmentPaths(path);
  if (!filePath) return null;

  const base = process.env.NEXT_PUBLIC_ERP_URL?.trim().replace(/\/$/, "");
  if (!base) return null;

  // Strip any origin so the file is always served from the configured base
  const normalizedPath = filePath.replace(/^https?:\/\/[^/]+/i, "");
  const withSlash = normalizedPath.startsWith("/")
    ? normalizedPath
    : `/${normalizedPath}`;

  return `${base}${safeEncodePath(withSlash)}`;
}

/** Turns a Frappe Attachment Gallery value into all absolute image URLs. */
export function erpFileUrls(value?: unknown): string[] {
  return attachmentPaths(value)
    .map((path) => erpFileUrl(path))
    .filter((url): url is string => Boolean(url));
}
