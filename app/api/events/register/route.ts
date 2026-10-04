import { NextResponse } from "next/server";
import { registerForEvent } from "@/lib/data/events";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const input = {
      event: typeof body.event === "string" ? body.event.trim() : "",
      name: typeof body.name === "string" ? body.name.trim() : "",
      email: typeof body.email === "string" ? body.email.trim() : "",
      phone: typeof body.phone === "string" ? body.phone.trim() : "",
      ticketType:
        typeof body.ticketType === "string"
          ? body.ticketType.trim()
          : undefined,
    };
    if (!input.event || !input.name || !input.email || !input.phone) {
      return NextResponse.json(
        { error: "Name, email, phone, and event are required." },
        { status: 400 },
      );
    }
    return NextResponse.json(await registerForEvent(input));
  } catch {
    return NextResponse.json(
      { error: "Registration could not be completed." },
      { status: 502 },
    );
  }
}
