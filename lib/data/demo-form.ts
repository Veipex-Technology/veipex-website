import "server-only";
import { createDoc, ErpError, getDoc, getList } from "@/lib/erpnext/client";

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

type NamedRow = {
  name: string;
};

const optionsCache = { tags: ["demo-form-options"] };

async function getDocTypeNames(doctype: string) {
  const rows = await getList<NamedRow>(
    doctype,
    { fields: ["name"], limit: 0, orderBy: "name asc" },
    optionsCache,
  );
  return uniqueValues(rows.map((row) => row.name));
}

/** Technology Item IDs are often random, so read the readable title instead. */
async function getTechnologyItemNames() {
  const rows = await getList<{ technology_item_name?: string }>(
    "Technology Item",
    { fields: ["technology_item_name"], limit: 0 },
    optionsCache,
  );
  const names = rows
    .map((row) => row.technology_item_name?.trim())
    .filter((name): name is string => Boolean(name));

  // Not split on commas: "Governance, Risk & Compliance (GRC)" is one item
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
}

/** The form sends titles, but ERPNext links rows to the Technology Item ID. */
async function toTechnologyRows(titles: string[]) {
  const items = await getList<{ name: string; technology_item_name?: string }>(
    "Technology Item",
    { fields: ["name", "technology_item_name"], limit: 0 },
    optionsCache,
  );
  const idByTitle = new Map(
    items.map((item) => [item.technology_item_name?.trim(), item.name]),
  );

  return titles.map((title) => ({
    interested_in_technology: idByTitle.get(title) ?? title,
  }));
}

/** Select options for the demo form. Never returns the submissions themselves (they contain personal data). */
export async function getDemoFormOptions() {
  const [products, technologies, services, countryRows] = await Promise.all([
    getDocTypeNames("Sub Item"),
    getTechnologyItemNames(),
    getDocTypeNames("Services"),
    getList<{ country_name?: string }>(
      "Country",
      { fields: ["country_name"], limit: 0 },
      optionsCache,
    ),
  ]);

  return {
    products,
    technologies,
    services,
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
      // Keep each selected value whole, including any commas
      const values = rows.flatMap((row) => {
        const value =
          typeof row === "object" && row !== null
            ? (row as Record<string, unknown>)[rowField]
            : row;
        return typeof value === "string" && value.trim() ? [value.trim()] : [];
      });
      if (name === "interested_in_technology") {
        payload[name] = await toTechnologyRows(values);
      } else {
        const linkedDoctype =
          name === "interstedin"
            ? "Interested In Products"
            : "Interested In Services";
        await ensureLinkedRecords(linkedDoctype, values);
        // The product field in ERPNext is "interested_in_product" (no "s")
        payload[name] =
          name === "interstedin"
            ? values.map((value) => ({ interested_in_product: value }))
            : rows;
      }
    }
  }

  for (const key of Object.keys(payload)) {
    if (payload[key] === "" || payload[key] == null) delete payload[key];
  }

  return createDoc<{ name: string }>(DOCTYPE, payload);
}
