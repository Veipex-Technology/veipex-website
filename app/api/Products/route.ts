import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getProductCatalog } from "@/lib/data/products";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      await getProductCatalog(localeFromRequest(request)),
    );
  } catch (error) {
    return apiError(
      "Products",
      error,
      "Product catalogue could not be loaded.",
    );
  }
}
