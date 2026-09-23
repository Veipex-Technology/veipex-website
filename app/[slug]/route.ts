import { NextRequest, NextResponse } from "next/server";

const ERP_BASE_URL = "http://127.0.0.1:8000";
const ERP_API_KEY = "24d0a9267c137ae";
const ERP_API_SECRET = "3700ac8a792ecad";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;

    const filters = JSON.stringify([["slug", "=", slug]]);

    const fields = JSON.stringify([
      "name",
      "sub_item_name",
      "slug",
      "description",
    ]);

    const response = await fetch(
      `${ERP_BASE_URL}/api/resource/Sub Item?filters=${encodeURIComponent(
        filters,
      )}&fields=${encodeURIComponent(fields)}`,
      {
        headers: {
          Authorization: `token ${ERP_API_KEY}:${ERP_API_SECRET}`,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorText = await response.text();

      return NextResponse.json(
        {
          error: "Failed to fetch Sub Item from ERPNext",
          details: errorText,
        },
        { status: response.status },
      );
    }

    const result = await response.json();

    if (!result.data || result.data.length === 0) {
      return NextResponse.json(
        {
          error: "Sub Item not found",
          slug,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(result.data[0]);
  } catch (error) {
    console.error("Sub Item API error:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    );
  }
}
