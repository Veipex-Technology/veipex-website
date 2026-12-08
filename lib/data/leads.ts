import "server-only";

import { createDoc, getList, ErpError } from "@/lib/erpnext/client";

const DOCTYPE = "Lead";

type ExistingLead = {
  name: string;
  email_id?: string;
};

type CreatedLead = {
  name: string;
};

export type LeadCaptureInput = {
  name: string;
  middleName: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  company?: string;
  productName?: string;
  resource?: string;
  fileUrl?: string;
};

export type LeadCaptureResult = {
  downloadUrl?: string;
  leadName: string;
  existing: boolean;
};

/**
 * Find an existing Lead by email.
 */
async function findLeadByEmail(email: string): Promise<ExistingLead | null> {
  const leads = await getList<ExistingLead>(DOCTYPE, {
    fields: ["name", "email_id"],
    filters: [["email_id", "=", email]],
    limit: 1,
  });

  return leads[0] ?? null;
}

/**
 * Create a new Lead or reuse an existing Lead.
 */
export async function captureLead(
  input: LeadCaptureInput,
): Promise<LeadCaptureResult> {
  const email = input.email.trim().toLowerCase();

  if (!email) {
    throw new Error("Email is required.");
  }

  let existingLead = await findLeadByEmail(email);

  // Reuse existing Lead.
  if (existingLead) {
    return buildResult(input, existingLead.name, true);
  }

  const description = input.fileUrl
    ? `Requested datasheet: ${input.productName || input.resource || "Product"}`
    : `Website inquiry: ${
        input.resource || input.productName || "General inquiry"
      }`;

  const firstName = input.name.trim();

  try {
    const created = await createDoc<CreatedLead>(DOCTYPE, {
      first_name: firstName,
      middle_name: input.middleName.trim(),
      email_id: email,
      mobile_no: input.phone,
      phone: input.phone,
      whatsapp_no: input.phone,
      company_name: input.company?.trim() || firstName,
      city: input.city.trim(),
      state: input.state.trim(),
      type: "Client",
      custom_gained_from_partnerreseller: "No",
      source: "Website",
      notes: [{ note: description }],
      lead_owner: process.env.ERPNEXT_LEAD_OWNER || undefined,
    });

    return buildResult(input, created.name, false);
  } catch (error) {
    // Handle simultaneous submissions.
    if (!(error instanceof ErpError) || error.status !== 409) {
      throw error;
    }

    existingLead = await findLeadByEmail(email);

    if (!existingLead) {
      throw error;
    }

    return buildResult(input, existingLead.name, true);
  }
}

/**
 * Build the response for both new and existing Leads.
 */
function buildResult(
  input: LeadCaptureInput,
  leadName: string,
  existing: boolean,
): LeadCaptureResult {
  const result: LeadCaptureResult = {
    leadName,
    existing,
  };

  if (input.fileUrl) {
    result.downloadUrl = `/api/datasheet?path=${encodeURIComponent(input.fileUrl)}`;
  }

  return result;
}
