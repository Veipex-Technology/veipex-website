import { NextResponse } from "next/server";

type ERPNextTechnology = {
  name: string;
  technology_category?: string;
  description?: string;
};

type ERPNextTechnologyItem = {
  name: string;
  technology_item_name?: string;
  assigned_to_technology_category?: string;
  description?: string;
};

export async function GET() {
  const baseUrl = "http://172.26.60.78:8000";
  const apiKey = "18fa94494a5fa23";
  const apiSecret = "9e066d4de5cba8e";

  if (!baseUrl || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Technology service is not configured yet." },
      { status: 503 },
    );
  }

  const technologyParams = new URLSearchParams({
    fields: JSON.stringify(["name", "technology_category", "description"]),
    limit_page_length: "100",
  });

  const technologyItemParams = new URLSearchParams({
    fields: JSON.stringify([
      "name",
      "technology_item_name",
      "assigned_to_technology_category",
      "description",
    ]),
    limit_page_length: "100",
  });

  try {
    // Get Technologies
    const technologyResponse = await fetch(
      `${baseUrl.replace(/\/$/, "")}/api/resource/Technology?${technologyParams}`,
      {
        headers: {
          Authorization: `token ${apiKey}:${apiSecret}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    const technologyText = await technologyResponse.text();

    if (!technologyResponse.ok) {
      return NextResponse.json(
        {
          error: "Technologies could not be loaded.",
          status: technologyResponse.status,
          statusText: technologyResponse.statusText,
          erpnextResponse: technologyText,
        },
        { status: 502 },
      );
    }

    // Get Technology Items
    const technologyItemResponse = await fetch(
      `${baseUrl.replace(/\/$/, "")}/api/resource/Technology%20Item?${technologyItemParams}`,
      {
        headers: {
          Authorization: `token ${apiKey}:${apiSecret}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    const technologyItemText = await technologyItemResponse.text();

    if (!technologyItemResponse.ok) {
      return NextResponse.json(
        {
          error: "Technology items could not be loaded.",
          status: technologyItemResponse.status,
          statusText: technologyItemResponse.statusText,
          erpnextResponse: technologyItemText,
        },
        { status: 502 },
      );
    }

    const technologyResult = JSON.parse(technologyText) as {
      data?: ERPNextTechnology[];
    };

    const technologyItemResult = JSON.parse(technologyItemText) as {
      data?: ERPNextTechnologyItem[];
    };

    return NextResponse.json({
      technologies: technologyResult.data ?? [],
      technologyItems: technologyItemResult.data ?? [],
    });
  } catch (error) {
    console.error("Technology API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Technology catalogue could not be loaded.",
      },
      { status: 502 },
    );
  }
}
