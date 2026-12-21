import { NextRequest, NextResponse } from "next/server";

import { searchVeipexKnowledge } from "@/lib/chatbot/knowledge";

import {
  generateVeipexAnswer,
  type ChatHistoryMessage,
} from "@/lib/chatbot/openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const maxDuration = 60;

interface ChatRequest {
  message?: unknown;
  history?: unknown;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    { status },
  );
}

function validateHistory(history: unknown): ChatHistoryMessage[] {
  if (!Array.isArray(history)) return [];

  return history
    .filter(
      (item): item is ChatHistoryMessage =>
        item !== null &&
        typeof item === "object" &&
        ((item as ChatHistoryMessage).role === "user" ||
          (item as ChatHistoryMessage).role === "assistant") &&
        typeof (item as ChatHistoryMessage).content === "string",
    )
    .slice(-8)
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, 2000),
    }));
}

function createSources(
  knowledge: Awaited<ReturnType<typeof searchVeipexKnowledge>>,
) {
  const websiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

  return knowledge.map((item) => {
    let url: string | null = null;

    if (websiteUrl && item.route) {
      const route = item.route.trim().replace(/^\/+/, "");

      const isSafeRoute =
        route.length > 0 &&
        !route.includes("..") &&
        !route.includes("\\") &&
        !/^https?:/i.test(route);

      if (isSafeRoute) {
        url = `${websiteUrl}/${route
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`;
      }
    }

    return {
      title: item.title,
      doctype: item.doctype,
      url,
    };
  });
}

export async function POST(request: NextRequest) {
  try {
    let body: ChatRequest;

    try {
      body = (await request.json()) as ChatRequest;
    } catch {
      return errorResponse("Invalid request body.", 400);
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return errorResponse("Please enter a message.", 400);
    }

    if (message.length > 2000) {
      return errorResponse("Your message is too long.", 400);
    }

    const history = validateHistory(body.history);

    console.info("[Veipex Chatbot] New visitor question:", message);

    // STEP 1: Retrieve live CMS information.
    const knowledge = await searchVeipexKnowledge(message);

    console.info("[Veipex Chatbot] Retrieved knowledge:", knowledge.length);

    console.info(
      "[Veipex Chatbot] Knowledge records:",
      knowledge.map((item) => ({
        doctype: item.doctype,
        title: item.title,
      })),
    );

    // STEP 2: Generate the answer using OpenAI.
    const answer = await generateVeipexAnswer(message, knowledge, history);

    // STEP 3: Prepare source links.
    const sources = createSources(knowledge);

    console.info("[Veipex Chatbot] Answer generated successfully.");

    return NextResponse.json({
      success: true,
      answer,
      sources,
    });
  } catch (error) {
    console.error("[Veipex Chatbot] Request failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Sorry, our AI assistant is temporarily unavailable. Please try again or contact the Veipex team.",
      },
      { status: 500 },
    );
  }
}
