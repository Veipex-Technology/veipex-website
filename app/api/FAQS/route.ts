import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getFaqs } from "@/lib/data/faqs";

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      faqList: await getFaqs(localeFromRequest(request)),
    });
  } catch (error) {
    return apiError("FAQS", error, "FAQs could not be loaded.");
  }
}
