import { NextResponse } from "next/server";
import { apiError } from "@/lib/api/http";
import { captureLead } from "@/lib/data/leads";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: {
    name?: unknown;
    phone?: unknown;
    email?: unknown;
    resource?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const resource =
    typeof body.resource === "string" ? body.resource.trim() : "";

  if (!name || !phone || !email || !resource) {
    return NextResponse.json(
      { error: "Name, phone and email are required." },
      { status: 400 },
    );
  }
  if (!EMAIL.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  try {
    const result = await captureLead({ name, phone, email, resource });
    return NextResponse.json(result);
  } catch (error) {
    return apiError(
      "lead-capture",
      error,
      "We could not process your request. Please try again.",
    );
  }
}
