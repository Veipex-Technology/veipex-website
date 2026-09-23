import { NextResponse } from "next/server";

type FAQS = {
  name?: string;
  question_number?: string | number;
  frequently_question?: string;
  frequently_answer?: string;
};

type FAQSA = {
  name?: string;
  assigned_to_frequently_question?: string;
};

type ERPResponse<T> = {
  data?: T[];
};

type ERPDocumentResponse<T> = {
  data?: T;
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

  const result = (await response.json()) as ERPResponse<T>;

  return Array.isArray(result.data) ? result.data : [];
}

async function fetchFAQDocument(name: string): Promise<FAQS> {
  const baseUrl = "http://127.0.0.1:8000";

  const apiKey = "24d0a9267c137ae";
  const apiSecret = "3700ac8a792ecad";

  const response = await fetch(
    `${baseUrl}/api/resource/FAQS/${encodeURIComponent(name)}`,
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
      `FAQ ${name} could not be loaded. ERPNext returned ${response.status}: ${errorText}`,
    );
  }

  const result = (await response.json()) as ERPDocumentResponse<FAQS>;

  return result.data ?? {};
}

export async function GET() {
  try {
    // -----------------------------------------
    // 1. Fetch FAQS list
    // -----------------------------------------

    const faqList = await fetchERPCollection<FAQS>("FAQS", [
      "name",
      "question_number",
      "frequently_question",
      "frequently_answer",
    ]);

    console.log("Fetched FAQS list:", faqList);
    // -----------------------------------------
    // 2. Fetch full FAQ documents
    //    individually to get frequently_answer
    // -----------------------------------------

    // const faqs = await Promise.all(
    //   faqList.map(async (faq) => {
    //     if (!faq.name) {
    //       return faq;
    //     }

    //     return await fetchFAQDocument(faq.name);
    //   }),
    // );

    // -----------------------------------------
    // 3. Fetch FAQS-A
    // -----------------------------------------

    // const faqsA = await fetchERPCollection<FAQSA>("FAQS-A", [
    //   "name",
    //   "assigned_to_frequently_question",
    // ]);

    // -----------------------------------------
    // 4. Return everything
    // -----------------------------------------

    // console.log({
    //   faqList,
    //   //   faqs,
    //   //   faqsA,
    // });

    return NextResponse.json({
      faqList,
      //   faqs,
      //   faqsA,
    });
  } catch (error) {
    console.error("FAQ API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "FAQS catalogue could not be loaded.",
      },
      { status: 502 },
    );
  }
}
