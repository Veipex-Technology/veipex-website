import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getPartners, getPartnerCategories } from "@/lib/data/partners";

export async function GET(request: NextRequest) {
  try {
    const locale = localeFromRequest(request);

    const [partners, categories] = await Promise.all([
      getPartners(locale),
      getPartnerCategories(locale),
    ]);

    return NextResponse.json({
      categories,
      partners,
    });
  } catch (error) {
    return apiError("Partners", error, "Partners could not be loaded.");
  }
}
