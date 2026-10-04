import { NextResponse, type NextRequest } from "next/server";
import { apiError, formString, localeFromRequest } from "@/lib/api/http";
import { createDemoRequest, getDemoFormOptions } from "@/lib/data/demo-form";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      await getDemoFormOptions(localeFromRequest(request)),
    );
  } catch (error) {
    return apiError(
      "Book-Demo GET",
      error,
      "Demo form options could not be loaded.",
    );
  }
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid form submission." },
      { status: 400 },
    );
  }

  const field = (name: string) => formString(form, name);
  const tableMultiSelect = (name: string, rowField: string) => {
    const values = form
      .getAll(name)
      .filter((value): value is string => typeof value === "string")
      .map((value) => value.trim())
      .filter(Boolean);
    if (values.length === 1) {
      try {
        const parsed = JSON.parse(values[0]);
        if (Array.isArray(parsed)) return JSON.stringify(parsed);
      } catch {
        // Treat the value as a regular selection.
      }
    }
    return values.length > 0
      ? JSON.stringify(values.map((value) => ({ [rowField]: value })))
      : "";
  };
  const input = {
    full_name: field("full_name"),
    phone_number: field("phone_number"),
    email_addrees: field("email_addrees"),
    country: field("country"),
    company_name: field("company_name"),
    message: field("message"),
    custom_is_partner: ["1", "true", "on"].includes(
      field("custom_is_partner")?.toLowerCase() || "",
    )
      ? true
      : undefined,
    interstedin: tableMultiSelect("interstedin", "interested_in_products"),
    interested_in_technology: tableMultiSelect(
      "interested_in_technology",
      "interested_in_technology",
    ),
    interested_in_services: tableMultiSelect(
      "interested_in_services",
      "interested_in_services",
    ),
  };

  if (
    !input.full_name ||
    !input.phone_number ||
    !input.email_addrees ||
    !input.company_name
  ) {
    return NextResponse.json(
      {
        error: "Full name, phone number, email, and company name are required.",
      },
      { status: 400 },
    );
  }
  if (!EMAIL.test(input.email_addrees)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  try {
    const created = await createDemoRequest(input);
    return NextResponse.json({ success: true, name: created.name });
  } catch (error) {
    return apiError(
      "Book-Demo POST",
      error,
      "Your demo request could not be submitted.",
    );
  }
}
