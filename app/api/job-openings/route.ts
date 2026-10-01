import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getTechnologyCatalog } from "@/lib/data/technology";

// Mirrors the previous behaviour (Technology data); switch to the Job Opening DocType once it's defined
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(
      await getTechnologyCatalog(localeFromRequest(request)),
    );
  } catch (error) {
    return apiError("job-openings", error, "Job openings could not be loaded.");
  }
}
