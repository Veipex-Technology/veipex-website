import { NextResponse } from "next/server";
import { apiError } from "@/lib/api/http";
import { submitContactRequest } from "@/lib/data/contact";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const input = {
      name: typeof body.name === "string" ? body.name.trim() : "",
      phone: typeof body.phone === "string" ? body.phone.trim() : "",
      email: typeof body.email === "string" ? body.email.trim() : "",
      subject: typeof body.subject === "string" ? body.subject.trim() : "",
      message: typeof body.message === "string" ? body.message.trim() : "",
    };
    if (
      !input.name ||
      !input.phone ||
      !input.email ||
      !input.subject ||
      !input.message
    ) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 },
      );
    }
    if (!EMAIL.test(input.email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    return NextResponse.json(await submitContactRequest(input));
  } catch (error) {
    return apiError("contact", error, "Your message could not be sent.");
  }
}
