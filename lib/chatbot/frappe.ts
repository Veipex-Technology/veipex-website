export interface FrappeDocument {
  name: string;
  [key: string]: unknown;
}

interface FrappeListResponse {
  data?: FrappeDocument[];
}

function getFrappeConfig() {
  const baseUrl = process.env.ERPNEXT_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.ERPNEXT_API_KEY?.trim();
  const apiSecret = process.env.ERPNEXT_API_SECRET?.trim();

  if (!baseUrl || !apiKey || !apiSecret) {
    throw new Error(
      "Missing ERPNEXT_URL, ERPNEXT_API_KEY, or ERPNEXT_API_SECRET.",
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw new Error("ERPNEXT_URL is not a valid URL.");
  }

  if (
    parsedUrl.protocol !== "https:" &&
    parsedUrl.hostname !== "localhost" &&
    parsedUrl.hostname !== "127.0.0.1"
  ) {
    throw new Error("ERPNext must use HTTPS in production.");
  }

  return {
    baseUrl,
    apiKey,
    apiSecret,
  };
}

export async function getFrappeDocuments(
  doctype: string,
  limit = 50,
): Promise<FrappeDocument[]> {
  const { baseUrl, apiKey, apiSecret } = getFrappeConfig();

  if (!doctype.trim()) {
    throw new Error("Frappe DocType cannot be empty.");
  }

  const safeLimit = Math.min(100, Math.max(1, Math.floor(limit)));

  const url = new URL(`${baseUrl}/api/resource/${encodeURIComponent(doctype)}`);

  url.searchParams.set("fields", JSON.stringify(["*"]));

  url.searchParams.set("limit_page_length", String(safeLimit));

  url.searchParams.set("order_by", "modified desc");

  console.info(`[Veipex Chatbot] Fetching Frappe DocType: ${doctype}`);

  let response: Response;

  try {
    response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `token ${apiKey}:${apiSecret}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    console.error(`[Veipex Chatbot] Connection error for ${doctype}:`, error);

    throw new Error(
      `Unable to connect to ERPNext while retrieving ${doctype}.`,
    );
  }

  if (!response.ok) {
    const errorText = await response.text();

    console.error(`[Veipex Chatbot] Frappe API error`, {
      doctype,
      status: response.status,
      response: errorText.slice(0, 500),
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error(
        `ERPNext authentication or permission error for ${doctype}.`,
      );
    }

    if (response.status === 404) {
      throw new Error(`DocType "${doctype}" was not found in ERPNext.`);
    }

    throw new Error(
      `ERPNext request failed for ${doctype}: HTTP ${response.status}.`,
    );
  }

  let result: FrappeListResponse;

  try {
    result = (await response.json()) as FrappeListResponse;
  } catch {
    throw new Error(
      `Invalid JSON response received from ERPNext for ${doctype}.`,
    );
  }

  if (!Array.isArray(result.data)) {
    throw new Error(
      `ERPNext returned an invalid data structure for ${doctype}.`,
    );
  }

  console.info(
    `[Veipex Chatbot] Successfully retrieved ${result.data.length} records from ${doctype}.`,
  );

  return result.data;
}
