import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getTechnologyCatalog } from "@/lib/data/technology";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      await getTechnologyCatalog(localeFromRequest(request)),
    );
  } catch (error) {
    return apiError(
      "technology",
      error,
      "Technology catalogue could not be loaded.",
    );
  }
}
