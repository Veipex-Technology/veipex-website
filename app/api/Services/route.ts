import { NextResponse } from "next/server";

type Service = {
  name?: string;
  service_name?: string;
  service_description?: string;
};

async function fetchERPCollection<T>(
  resourceName: string,
  fields: string[],
): Promise<T[]> {
  const baseUrl = "http://127.0.0.1:8000";
  const apiKey = "24d0a9267c137ae";
  const apiSecret = "3700ac8a792ecad";

  const params = new URLSearchParams({
    fields: JSON.stringify(fields),
    limit_page_length: "100",
  });

  const response = await fetch(
    `${baseUrl}/api/resource/${encodeURIComponent(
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
    const services = await fetchERPCollection<Service>("Services", [
      "name",
      "service_name",
      "service_description",
    ]);

    return NextResponse.json({
      services,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Services could not be loaded.",
      },
      { status: 502 },
    );
  }
}
