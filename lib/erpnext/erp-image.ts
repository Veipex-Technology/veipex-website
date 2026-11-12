const ERP_BASE_URL =
  process.env.NEXT_PUBLIC_ERP_BASE_URL ||
  process.env.ERPNEXT_URL ||
  "http://test.localhost:8000";

export function getErpImageUrl(image?: string | null): string | undefined {
  if (!image) return undefined;

  // Preserve external image URLs.
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  // Convert ERPNext relative file paths to absolute URLs.
  if (image.startsWith("/files/")) {
    return `${ERP_BASE_URL.replace(/\/$/, "")}${image}`;
  }

  return image;
}
