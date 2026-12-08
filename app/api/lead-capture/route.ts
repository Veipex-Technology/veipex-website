import { NextResponse } from "next/server";
import { captureLead } from "@/lib/data/leads";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Accept international phone numbers with optional +, spaces,
// parentheses, dots and hyphens.
const PHONE = /^\+?[\d\s().-]{7,25}$/;

type RequestBody = {
  name?: unknown;
  middleName?: unknown;
  phone?: unknown;
  email?: unknown;
  company?: unknown;
  city?: unknown;
  state?: unknown;
  productName?: unknown;
  fileUrl?: unknown;
  resource?: unknown;
};

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function badRequest(error: string) {
  return NextResponse.json({ ok: false, error }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    let body: RequestBody;

    try {
      body = (await request.json()) as RequestBody;
    } catch {
      return badRequest("Invalid request body.");
    }

    const name = str(body.name);
    const middleName = str(body.middleName);
    const phone = str(body.phone);
    const email = str(body.email).toLowerCase();
    const company = str(body.company);
    const city = str(body.city);
    const state = str(body.state);
    const resource = str(body.resource);
    const productName = str(body.productName) || resource;
    const fileUrl = str(body.fileUrl);

    // Required fields.
    if (!name || !middleName || !phone || !email || !city || !state) {
      return badRequest("Please fill in all required fields.");
    }

    if (!EMAIL.test(email)) {
      return badRequest("Please enter a valid email address.");
    }

    if (!PHONE.test(phone) || phone.replace(/\D/g, "").length < 7) {
      return badRequest("Please enter a valid phone number.");
    }

    if (!fileUrl) {
      return badRequest("The requested datasheet URL is missing.");
    }

    // Only accept relative ERP file paths or URLs from your ERPNext host.
    const erpUrl = process.env.ERPNEXT_URL;

    if (!erpUrl) {
      throw new Error("ERPNEXT_URL is not configured.");
    }

    const erpBase = new URL(erpUrl);

    let parsedFileUrl: URL;
    try {
      parsedFileUrl = new URL(fileUrl, erpBase);
    } catch {
      return badRequest("Invalid datasheet URL.");
    }

    if (
      parsedFileUrl.protocol !== "https:" &&
      parsedFileUrl.protocol !== "http:"
    ) {
      return badRequest("Invalid datasheet URL.");
    }

    if (parsedFileUrl.origin !== erpBase.origin) {
      return badRequest("Invalid datasheet URL host.");
    }

    if (!parsedFileUrl.pathname.startsWith("/files/")) {
      return badRequest("Invalid datasheet URL.");
    }

    // Create or reuse the ERPNext Lead.
    const result = await captureLead({
      name,
      middleName,
      phone,
      email,
      company,
      city,
      state,
      productName,
      resource,
      fileUrl: parsedFileUrl.pathname + parsedFileUrl.search,
    });

    if (!result.downloadUrl) {
      throw new Error("Download URL was not generated.");
    }

    return NextResponse.json({
      ok: true,
      leadName: result.leadName,
      existing: result.existing,
      downloadUrl: result.downloadUrl,
    });
  } catch (error) {
    console.error("[api/lead-capture]", error);

    const detail =
      process.env.NODE_ENV !== "production" && error instanceof Error
        ? error.message
        : undefined;

    return NextResponse.json(
      {
        ok: false,
        error: detail ?? "We could not process your request. Please try again.",
      },
      { status: 502 },
    );
  }
}
