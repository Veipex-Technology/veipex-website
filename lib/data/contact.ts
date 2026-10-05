import "server-only";
import { createDoc } from "@/lib/erpnext/client";

export async function submitContactRequest(input: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}) {
  const lead = await createDoc<{ name: string }>("Lead", {
    lead_name: input.name,
    mobile_no: input.phone,
    email_id: input.email,
    source: "Website Contact Form",
    notes: `${input.subject}\n\n${input.message}`,
  });
  return { success: true, name: lead.name };
}
