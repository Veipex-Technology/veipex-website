import "server-only";
import { callMethodPost } from "@/lib/erpnext/client";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const row = (label: string, value: string) => `
  <tr>
    <td style="padding:10px 0;width:90px;color:#6b7280;border-bottom:1px solid #eee;">${label}</td>
    <td dir="auto" style="padding:10px 0;color:#111827;border-bottom:1px solid #eee;">${escapeHtml(value)}</td>
  </tr>`;

export async function submitContactRequest(input: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}) {
  const message = escapeHtml(input.message).replace(/\r?\n/g, "<br>");

  const content = `
    <div style="max-width:600px;font-family:Arial,sans-serif;font-size:14px;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
      <div style="background:#0f4c81;color:#ffffff;padding:18px 24px;font-size:18px;font-weight:bold;">
        New Website Inquiry
      </div>
      <div style="padding:16px 24px 24px;">
        <table style="width:100%;border-collapse:collapse;">
          ${row("Name", input.name)}
          ${row("Phone", input.phone)}
          ${row("Email", input.email)}
          ${row("Subject", input.subject)}
        </table>
        <p style="color:#6b7280;margin:20px 0 8px;">Message</p>
        <div dir="auto" style="background:#f9fafb;padding:14px;border-radius:6px;color:#111827;line-height:1.6;">
          ${message}
        </div>
        <p style="margin:20px 0 0;">
          <a href="mailto:${encodeURIComponent(input.email)}" style="background:#0f4c81;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;">Reply to sender</a>
        </p>
      </div>
    </div>`;

  await callMethodPost("frappe.core.doctype.communication.email.make", {
    sender: "erpnotification3@gmail.com",
    sender_full_name: "Veipex Website Contact Us Inquiries",
    recipients: "info@veipex.com",
    subject: `Contact form: ${input.subject}`,
    content,
    send_email: 1,
  });

  return { success: true };
}
