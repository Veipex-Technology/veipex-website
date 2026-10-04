import "server-only";
import { createDoc, ErpError, getDoc, getList } from "@/lib/erpnext/client";
import { getProductCatalog } from "@/lib/data/products";
import { getServices } from "@/lib/data/services";
import { getTechnologyCatalog } from "@/lib/data/technology";
import type { Locale } from "@/lib/i18n/config";

const DOCTYPE = "Demo Form";

export type DemoRequest = {
  full_name: string;
  phone_number: string;
  email_addrees: string;
  country?: string;
  company_name: string;
  message?: string;
  custom_is_partner?: boolean;
  /** Raw form value: JSON array of child rows, or a comma/newline separated list */
  interstedin?: string;
  interested_in_technology?: string;
  interested_in_services?: string;
};

/** Flattens ERPNext values (strings, arrays, Table MultiSelect rows, objects) into a string list. */
function normalizeMultiValue(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap(normalizeMultiValue);

  if (typeof value === "object") {
    const row = value as Record<string, unknown>;
    if (row.interested_in_products != null)
      return normalizeMultiValue(row.interested_in_products);
    const extracted = row.value ?? row.label ?? row.name;
    if (extracted != null) return normalizeMultiValue(extracted);
    return Object.values(row).flatMap((v) =>
      typeof v === "string" || typeof v === "number"
        ? normalizeMultiValue(v)
        : [],
    );
  }

  return String(value)
    .split(/[\n,]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const uniqueValues = (values: unknown[]) =>
  [...new Set(values.flatMap(normalizeMultiValue))].sort((a, b) =>
    a.localeCompare(b),
  );

// Best-effort: the API user may lack read/create rights on link DocTypes, so Frappe stays the final validator.
async function ensureLinkedRecords(doctype: string, values: string[]) {
  await Promise.all(
    [...new Set(values)].map(async (value) => {
      try {
        await getDoc(doctype, value, { tags: ["demo-form-links"] });
      } catch (error) {
        if (!(error instanceof ErpError) || error.status !== 404) return;
        await createDoc(doctype, { name: value }).catch(() => undefined);
      }
    }),
  );
}

/** Select options for the demo form. Never returns the submissions themselves (they contain personal data). */
export async function getDemoFormOptions(locale: Locale) {
  const cache = { tags: ["demo-form-options"] };
  const [productCatalog, technologyCatalog, services, countryRows] =
    await Promise.all([
      getProductCatalog(locale),
      getTechnologyCatalog(locale),
      getServices(locale),
      getList<{ country_name?: string }>(
        "Country",
        { fields: ["country_name"], limit: 0 },
        cache,
      ),
    ]);

  return {
    products: uniqueValues([
      productCatalog.subItems.map((item) => item.sub_item_name || item.name),
      productCatalog.subItemLists.map((item) => item.page_header || item.name),
      productCatalog.items.map((item) => item.name),
      productCatalog.products.map((product) => product.name),
    ]),
    technologies: uniqueValues([
      technologyCatalog.technologyItems.map(
        (item) => item.technology_item_name || item.name,
      ),
      technologyCatalog.technologies.map(
        (technology) => technology.technology_category || technology.name,
      ),
    ]),
    services: uniqueValues(
      services.map((service) => service.service_name || service.name),
    ),
    countries: countryRows
      .map((c) => c.country_name?.trim())
      .filter((n): n is string => Boolean(n))
      .sort((a, b) => a.localeCompare(b)),
  };
}

export async function createDemoRequest(input: DemoRequest) {
  const {
    interstedin: interstedinRaw,
    interested_in_technology: technologyRaw,
    interested_in_services: servicesRaw,
    ...fields
  } = input;
  const payload: Record<string, unknown> = { ...fields };

  const tableMultiSelectFields = [
    {
      name: "interstedin",
      raw: interstedinRaw,
      rowField: "interested_in_products",
    },
    {
      name: "interested_in_technology",
      raw: technologyRaw,
      rowField: "interested_in_technology",
    },
    {
      name: "interested_in_services",
      raw: servicesRaw,
      rowField: "interested_in_services",
    },
  ];

  for (const { name, raw, rowField } of tableMultiSelectFields) {
    if (!raw) continue;

    let rows: unknown;
    try {
      rows = JSON.parse(raw);
    } catch {
      rows = normalizeMultiValue(raw).map((value) => ({
        [rowField]: value,
      }));
    }
    if (Array.isArray(rows) && rows.length > 0) {
      const values = rows.flatMap((row) =>
        typeof row === "object" && row !== null
          ? normalizeMultiValue((row as Record<string, unknown>)[rowField])
          : normalizeMultiValue(row),
      );
      const linkedDoctype =
        name === "interstedin"
          ? "Interested In Products"
          : name === "interested_in_technology"
            ? "Interested In Technology"
            : "Interested In Services";
      await ensureLinkedRecords(linkedDoctype, values);
      payload[name] = rows;
    }
  }

  for (const key of Object.keys(payload)) {
    if (payload[key] === "" || payload[key] == null) delete payload[key];
  }

  return createDoc<{ name: string }>(DOCTYPE, payload);
}
