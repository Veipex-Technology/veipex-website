import { NextResponse } from "next/server";
import { getRawEvents } from "@/lib/data/events";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = searchParams.get("locale") === "ar" ? "ar" : "en";

    const events = await getRawEvents(locale);

    return NextResponse.json({
      success: true,
      data: events,
    });
  } catch (error) {
    console.error("Failed to fetch events:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch events.",
      },
      { status: 500 },
    );
  }
}
