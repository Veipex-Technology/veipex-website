import { NextResponse } from "next/server";
import { registerForEvent } from "@/lib/data/blogs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const input = {
      blogPost: typeof body.blogPost === "string" ? body.blogPost.trim() : "",
      fullName: typeof body.fullName === "string" ? body.fullName.trim() : "",
      email: typeof body.email === "string" ? body.email.trim() : "",
      phone: typeof body.phone === "string" ? body.phone.trim() : "",
    };
    if (!input.blogPost || !input.fullName || !input.email || !input.phone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required." },
        { status: 400 },
      );
    }
    if (!EMAIL.test(input.email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    return NextResponse.json(await registerForEvent(input));
  } catch (error) {
    const raw = JSON.stringify(
      (error as { payload?: unknown }).payload || "",
    ).toLowerCase();
    const message = raw.includes("closed")
      ? "Registration closed."
      : raw.includes("registered")
        ? "You are already registered."
        : "Registration could not be completed.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 502 },
    );
  }
}
