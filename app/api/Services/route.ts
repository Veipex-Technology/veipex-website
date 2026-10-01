import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getServices } from "@/lib/data/services";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      services: await getServices(localeFromRequest(request)),
    });
  } catch (error) {
    return apiError("Services", error, "Services could not be loaded.");
  }
}
