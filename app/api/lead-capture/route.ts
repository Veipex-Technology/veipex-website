import { NextResponse } from "next/server";
import { captureLead } from "@/lib/data/leads";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Accept international phone numbers with optional +, spaces,
// parentheses, dots and hyphens.
const PHONE = /^\+?[\d\s().-]{7,25}$/;

type RequestBody = {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  company?: unknown;
  productName?: unknown;
  fileUrl?: unknown;
  resource?: unknown;
};

export async function POST(request: Request) {
  try {
    let body: RequestBody;

    try {
      body = (await request.json()) as RequestBody;
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid request body." },
        { status: 400 },
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";

    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const company = typeof body.company === "string" ? body.company.trim() : "";

    const resource =
      typeof body.resource === "string" ? body.resource.trim() : "";

    const productName =
      typeof body.productName === "string" ? body.productName.trim() : resource;

    const fileUrl = typeof body.fileUrl === "string" ? body.fileUrl.trim() : "";

    // Required fields.
    if (!name || !phone || !email) {
      return NextResponse.json(
        {
          ok: false,
          error: "Name, phone and email are required.",
        },
        { status: 400 },
      );
    }

    // Validate email.
    if (!EMAIL.test(email)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    // Validate phone.
    if (!PHONE.test(phone) || phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid phone number.",
        },
        { status: 400 },
      );
    }

    // Datasheet URL is required.
    if (!fileUrl) {
      return NextResponse.json(
        {
          ok: false,
          error: "The requested datasheet URL is missing.",
        },
        { status: 400 },
      );
    }

    // Only accept relative ERP file paths or URLs from your ERPNext host.
    const erpUrl = process.env.ERPNEXT_URL;

    if (!erpUrl) {
      throw new Error("ERPNEXT_URL is not configured.");
    }

    const erpBase = new URL(erpUrl);
    const parsedFileUrl = new URL(fileUrl, erpBase);

    if (
      parsedFileUrl.protocol !== "https:" &&
      parsedFileUrl.protocol !== "http:"
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid datasheet URL." },
        { status: 400 },
      );
    }

    if (parsedFileUrl.origin !== erpBase.origin) {
      return NextResponse.json(
        { ok: false, error: "Invalid datasheet URL host." },
        { status: 400 },
      );
    }

    if (!parsedFileUrl.pathname.startsWith("/files/")) {
      return NextResponse.json(
        { ok: false, error: "Invalid datasheet URL." },
        { status: 400 },
      );
    }

    // Create or reuse the ERPNext Lead.
    const result = await captureLead({
      name,
      phone,
      email,
      company,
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

    return NextResponse.json(
      {
        ok: false,
        error: "We could not process your request. Please try again.",
      },
      { status: 502 },
    );
  }
}
