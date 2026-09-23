import { NextResponse } from "next/server";

type Technology = {
  name?: string;
  technology_category?: string;
  description?: string;
};

type TechnologyItem = {
  name?: string; // Technology Item No.
  technology_item_name?: string;
  assigned_to_technology_category?: string;
  description?: string;
};

async function fetchERPCollection<T>(
  resourceName: string,
  fields: string[],
): Promise<T[]> {
  const baseUrl = "http://127.0.0.1:8000";
  const apiKey = "24d0a9267c137ae";
  const apiSecret = "3700ac8a792ecad";

  if (!baseUrl || !apiKey || !apiSecret) {
    throw new Error("ERPNext service is not configured yet.");
  }

  const params = new URLSearchParams({
    fields: JSON.stringify(fields),
    limit_page_length: "100",
  });

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/api/resource/${encodeURIComponent(
      resourceName,
    )}?${params.toString()}`,
    {
      headers: {
        Authorization: `token ${apiKey}:${apiSecret}`,
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `${resourceName} could not be loaded. ERPNext returned ${response.status}: ${errorText}`,
    );
  }

  const result = (await response.json()) as {
    data?: T[];
  };

  return Array.isArray(result.data) ? result.data : [];
}

export async function GET() {
  try {
    // Fetch Technologies
    const technologies = await fetchERPCollection<Technology>("Technology", [
      "name",
      "technology_category",
      "description",
    ]);

    // Fetch Technology Items
    const technologyItems = await fetchERPCollection<TechnologyItem>(
      "Technology Item",
      [
        "name",
        "technology_item_name",
        "assigned_to_technology_category",
        "description",
      ],
    );

    return NextResponse.json({
      technologies,
      technologyItems,
    });
  } catch (error) {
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
