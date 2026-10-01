import "server-only";
import { createDoc } from "@/lib/erpnext/client";

const DOCTYPE = "Lead";

export type LeadCaptureInput = {
  name: string;
  phone: string;
  email: string;
  /** Slug of the product sub-item (or other resource) the visitor asked to download. */
  resource: string;
};

/**
 * Placeholder: stores the lead in ERPNext and returns a download URL. Until the resource ->
 * PDF mapping DocType exists, every request resolves to the same placeholder brochure.
 */
export async function captureLead(
  input: LeadCaptureInput,
): Promise<{ downloadUrl: string }> {
  await createDoc(DOCTYPE, {
    lead_name: input.name,
    mobile_no: input.phone,
    email_id: input.email,
    source: "Website Download",
    // Free-text field noting which resource triggered the request
    website: input.resource,
  });

  return {
    downloadUrl: `/downloads/${encodeURIComponent(input.resource)}.pdf`,
  };
}
