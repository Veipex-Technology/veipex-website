import "server-only";
import { createDoc, ErpError } from "@/lib/erpnext/client";

/**
 * Placeholder subscription. When ERPNEXT_NEWSLETTER_GROUP is set, the email is stored as an
 * ERPNext "Email Group Member" of that group; otherwise the call is accepted without storing.
 */
export async function subscribeToNewsletter(email: string): Promise<void> {
  const emailGroup = process.env.ERPNEXT_NEWSLETTER_GROUP;
  if (!emailGroup) {
    console.info(
      "[newsletter] ERPNEXT_NEWSLETTER_GROUP not set; subscription accepted but not stored.",
    );
    return;
  }
  try {
    await createDoc("Email Group Member", { email_group: emailGroup, email });
  } catch (error) {
    // Already subscribed
    if (error instanceof ErpError && error.status === 409) return;
    throw error;
  }
}
