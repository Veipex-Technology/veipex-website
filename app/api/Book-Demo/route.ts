import { NextResponse } from "next/server";

type MultiSelectRow = {
  name?: unknown;
  value?: unknown;
  label?: unknown;
  interested_in_products?: unknown;
  [key: string]: unknown;
};

type DemoForm = {
  name?: string;
  full_name?: string;
  phone_number?: string;
  email_addrees?: string;
  country?: string;
  company_name?: string;

  // Table MultiSelect
  interstedin?: MultiSelectRow[] | unknown;

  // Other fields
  interested_in_technology?: unknown;
  interested_in_services?: unknown;

  message?: string;
};

type Country = {
  name?: string;
  country_name?: string;
};

const DEMO_SERVICE_FALLBACK = [
  "Cloud & AI",
  "Cybersecurity",
  "Unified Communications",
  "Digital Platforms",
  "Managed Infrastructure",
  "Systems Integration",
  "Data & Analytics",
  "Strategy & Architecture",
  "Business Applications",
  "Enterprise Networking",
];

const ERP_BASE_URL = "http://127.0.0.1:8000";
const ERP_API_KEY = "24d0a9267c137ae";
const ERP_API_SECRET = "3700ac8a792ecad";

/**
 * Normalize values coming from ERPNext.
 *
 * This supports:
 *
 * 1. Normal string
 * 2. Array
 * 3. Table MultiSelect child rows
 * 4. Objects
 */
function normalizeMultiValue(value: unknown): string[] {
  if (value === null || value === undefined) {
    return [];
  }

  // Array
  if (Array.isArray(value)) {
    return value.flatMap((item) => normalizeMultiValue(item));
  }

  // Object
  if (typeof value === "object") {
    const item = value as MultiSelectRow;

    /*
     * Table MultiSelect:
     *
     * interstedin
     *
     * [
     *   {
     *     "interested_in_products": "ERPNext"
     *   }
     * ]
     */

    if (
      item.interested_in_products !== undefined &&
      item.interested_in_products !== null
    ) {
      return normalizeMultiValue(item.interested_in_products);
    }

    // Generic object values
    const extracted = item.value ?? item.label ?? item.name;

    if (extracted !== undefined && extracted !== null) {
      return normalizeMultiValue(extracted);
    }

    // Last fallback:
    // inspect primitive values
    return Object.values(item).flatMap((fieldValue) => {
      if (typeof fieldValue === "string" || typeof fieldValue === "number") {
        return normalizeMultiValue(fieldValue);
      }

      return [];
    });
  }

  // String / number
  return String(value)
    .split(/[\n,]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Remove duplicates and sort alphabetically.
 */
function uniqueValues(values: unknown[]): string[] {
  const normalized = values.flatMap((value) => normalizeMultiValue(value));

  return [...new Set(normalized.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

/**
 * Fetch records from ERPNext.
 */
async function fetchERPCollection<T>(
  resourceName: string,
  fields: string[],
): Promise<T[]> {
  if (!ERP_BASE_URL || !ERP_API_KEY || !ERP_API_SECRET) {
    throw new Error("ERPNext service is not configured yet.");
  }

  const params = new URLSearchParams({
    fields: JSON.stringify(fields),
    limit_page_length: "100",
  });

  const response = await fetch(
    `${ERP_BASE_URL.replace(/\/$/, "")}/api/resource/${encodeURIComponent(
      resourceName,
    )}?${params.toString()}`,
    {
      headers: {
        Authorization: `token ${ERP_API_KEY}:${ERP_API_SECRET}`,
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `${resourceName} could not be loaded. ERPNext returned ${response.status}: ${errorText}`,
    );
  }

  const result = (await response.json()) as {
    data?: T[];
  };

  return Array.isArray(result.data) ? result.data : [];
}

/**
 * Fetch all country names from
 * ERPNext Country DocType.
 *
 * Country DocType:
 *
 * Label: Country Name
 * Type:  Data
 * Name:  country_name
 */
async function fetchCountries(): Promise<string[]> {
  const countryRecords = await fetchERPCollection<Country>("Country", [
    "name",
    "country_name",
  ]);

  return countryRecords
    .map((country) => country.country_name?.trim())
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b));
}

export async function GET() {
  try {
    // =========================================================
    // 1. Get Demo Form list
    // =========================================================

    const demoForms = await fetchERPCollection<DemoForm>("Demo Form", [
      "name",
      "full_name",
      "phone_number",
      "email_addrees",
      "country",
      "company_name",
      "interstedin",
      "interested_in_technology",
      "interested_in_services",
      "message",
    ]);

    console.log("========================================");

    console.log("DEMO FORM LIST:");

    console.log(JSON.stringify(demoForms, null, 2));

    console.log("========================================");

    // =========================================================
    // 2. Fetch complete Demo Form documents
    // =========================================================

    const fullDemoForms = await Promise.all(
      demoForms.map(async (demoForm) => {
        if (!demoForm.name) {
          return demoForm;
        }

        const response = await fetch(
          `${ERP_BASE_URL}/api/resource/Demo Form/${encodeURIComponent(
            demoForm.name,
          )}`,
          {
            headers: {
              Authorization: `token ${ERP_API_KEY}:${ERP_API_SECRET}`,
              Accept: "application/json",
            },
            cache: "no-store",
          },
        );

        if (!response.ok) {
          console.error(
            `Could not load Demo Form ${demoForm.name}:`,
            await response.text(),
          );

          return demoForm;
        }

        const result = (await response.json()) as {
          data?: DemoForm;
        };

        return result.data ?? demoForm;
      }),
    );

    // =========================================================
    // 3. Print complete Demo Forms
    // =========================================================

    console.log("========================================");

    console.log("ALL COMPLETE DEMO FORMS:");

    console.log(JSON.stringify(fullDemoForms, null, 2));

    console.log("========================================");

    // =========================================================
    // 4. Interested In Products
    // =========================================================

    console.log("INTERESTED IN PRODUCTS (interstedin):");

    fullDemoForms.forEach((item, index) => {
      console.log(`Demo Form ${index + 1}:`);

      console.log(JSON.stringify(item.interstedin, null, 2));
    });

    console.log("========================================");

    const products = uniqueValues(
      fullDemoForms.map((item) => item.interstedin),
    );

    console.log("UNIQUE INTERESTED IN PRODUCTS:");

    console.log(JSON.stringify(products, null, 2));

    console.log("========================================");

    // =========================================================
    // 5. Interested In Services
    // =========================================================

    console.log("INTERESTED IN SERVICES VALUES:");

    fullDemoForms.forEach((item, index) => {
      console.log(
        `Demo Form ${index + 1}:`,
        JSON.stringify(item.interested_in_services, null, 2),
      );
    });

    console.log("========================================");

    const services = uniqueValues(
      fullDemoForms.map((item) => item.interested_in_services),
    );

    console.log("UNIQUE SERVICES:");

    console.log(JSON.stringify(services, null, 2));

    console.log("========================================");

    // =========================================================
    // 6. Interested In Technology
    // =========================================================

    console.log("INTERESTED IN TECHNOLOGY VALUES:");

    fullDemoForms.forEach((item, index) => {
      console.log(
        `Demo Form ${index + 1}:`,
        JSON.stringify(item.interested_in_technology, null, 2),
      );
    });

    console.log("========================================");

    const technologies = uniqueValues(
      fullDemoForms.map((item) => item.interested_in_technology),
    );

    console.log("UNIQUE TECHNOLOGIES:");

    console.log(JSON.stringify(technologies, null, 2));

    console.log("========================================");

    // =========================================================
    // 7. Fetch Countries
    // =========================================================

    const countries = await fetchCountries();

    console.log("========================================");

    console.log("ALL COUNTRIES:");

    console.log(JSON.stringify(countries, null, 2));

    console.log("COUNTRY COUNT:", countries.length);

    console.log("========================================");

    // =========================================================
    // 8. Return API Response
    // =========================================================

    return NextResponse.json({
      demoForms: fullDemoForms,

      products,

      technologies,

      services: services.length > 0 ? services : DEMO_SERVICE_FALLBACK,

      countries,
    });
  } catch (error) {
    console.error("Demo Form GET ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Demo Form data could not be loaded.",
      },
      {
        status: 502,
      },
    );
  }
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();

    const getString = (name: string) => {
      const value = form.get(name);

      return typeof value === "string" ? value.trim() : "";
    };

    // =========================================================
    // Read normal fields
    // =========================================================

    const fullName = getString("full_name");

    const phoneNumber = getString("phone_number");

    const emailAddress = getString("email_addrees");

    const country = getString("country");

    const companyName = getString("company_name");

    const message = getString("message");

    // =========================================================
    // Read Table MultiSelect
    // =========================================================

    const interstedinRaw = getString("interstedin");

    const technologyRaw = getString("interested_in_technology");

    const servicesRaw = getString("interested_in_services");

    // =========================================================
    // Required fields
    // =========================================================

    if (!fullName || !phoneNumber || !emailAddress) {
      return NextResponse.json(
        {
          error: "Full name, phone number, and email are required.",
        },
        {
          status: 400,
        },
      );
    }

    // =========================================================
    // Parse Table MultiSelect
    // =========================================================

    let interstedin: unknown | undefined;

    if (interstedinRaw) {
      try {
        interstedin = JSON.parse(interstedinRaw);
      } catch {
        const values = normalizeMultiValue(interstedinRaw);

        interstedin = values.map((value) => ({
          interested_in_products: value,
        }));
      }
    }

    // =========================================================
    // Build payload
    // =========================================================

    const payload: Record<string, unknown> = {
      full_name: fullName,

      phone_number: phoneNumber,

      email_addrees: emailAddress,

      country,

      company_name: companyName,

      message,
    };

    // =========================================================
    // Add Table MultiSelect
    // =========================================================

    if (Array.isArray(interstedin) && interstedin.length > 0) {
      payload.interstedin = interstedin;
    }

    // =========================================================
    // Add Technology
    // =========================================================

    if (technologyRaw) {
      payload.interested_in_technology = technologyRaw;
    }

    // =========================================================
    // Add Services
    // =========================================================

    if (servicesRaw) {
      payload.interested_in_services = servicesRaw;
    }

    // =========================================================
    // Remove empty fields
    // =========================================================

    Object.keys(payload).forEach((key) => {
      const value = payload[key];

      if (value === "" || value === null || value === undefined) {
        delete payload[key];
      }
    });

    console.log("========================================");

    console.log("POST PAYLOAD TO ERPNEXT:");

    console.log(JSON.stringify(payload, null, 2));

    console.log("========================================");

    // =========================================================
    // Send to ERPNext
    // =========================================================

    const response = await fetch(
      `${ERP_BASE_URL.replace(/\/$/, "")}/api/resource/Demo Form`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Authorization: `token ${ERP_API_KEY}:${ERP_API_SECRET}`,

          Accept: "application/json",
        },

        body: JSON.stringify({
          data: payload,
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(
        `Demo Form submission failed. ERPNext returned ${response.status}: ${errorText}`,
      );
    }

    const created = (await response.json()) as {
      data?: DemoForm;
    };

    return NextResponse.json({
      success: true,

      data: created.data ?? null,
    });
  } catch (error) {
    console.error("Demo Form POST ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Your demo request could not be submitted.",
      },
      {
        status: 502,
      },
    );
  }
}
