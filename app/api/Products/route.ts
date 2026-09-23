import { NextResponse } from "next/server";

type Product = {
  name?: string;
  product_category?: string;
  description?: string;
};

type Item = {
  name?: string;
  item_category?: string;
  assigned_to_product?: string;
  description?: string;
};

type SubItemList = {
  name?: string;
  sub_item_category?: string;
  assigned_to_item?: string;
  description?: string;
  page_header?: string;
  page_subtitle?: string;
  cover_image?: string;
  page_description?: string;
};

type SubItem = {
  name?: string;
  sub_item_name?: string;
  assigned_to_sub_item_list?: string;
  description?: string;
  summarize_features?: string;
  key_feature?: string;
  sub_item_image?: string;
  sheet_url?: string;
  paner_of_page?: string;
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
    // ----------------------------------------
    // 1. Fetch Products
    // ----------------------------------------
    const products = await fetchERPCollection<Product>("Products", [
      "name",
      "product_category",
      "description",
    ]);

    // ----------------------------------------
    // 2. Fetch Items
    // ----------------------------------------
    const items = await fetchERPCollection<Item>("Items", [
      "name",
      "item_category",
      "assigned_to_product",
      "description",
    ]);

    // ----------------------------------------
    // 3. Fetch Sub Item List
    // ----------------------------------------
    const subItemLists = await fetchERPCollection<SubItemList>(
      "Sub Item List",
      [
        "name",
        "sub_item_category",
        "assigned_to_item",
        "description",
        "page_header",
        "page_subtitle",
        "cover_image",
        "page_description",
      ],
    );

    // ----------------------------------------
    // 4. Fetch Sub Items
    // ----------------------------------------
    const subItems = await fetchERPCollection<SubItem>("Sub Item", [
      "name",
      "sub_item_name",
      "assigned_to_sub_item_list",
      "description",
      "summarize_features",
      "key_feature",
      "sub_item_image",
      "sheet_url",
      "paner_of_page",
    ]);

    // ----------------------------------------
    // Return everything
    // ----------------------------------------
    return NextResponse.json({
      products,
      items,
      subItemLists,
      subItems,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Product catalogue could not be loaded.",
      },
      { status: 502 },
    );
  }
}
