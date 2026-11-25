const ERP_IMAGE_BASE_URL =
  process.env.NEXT_PUBLIC_ERP_URL || "http://127.0.0.1:8000";

function safeEncodePath(path: string): string {
  try {
    return encodeURI(decodeURI(path));
  } catch {
    return encodeURI(path);
  }
}

export function getErpImageUrl(image?: string | null): string | undefined {
  if (!image) return undefined;

  // Preserve external image URLs.
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  // Convert ERPNext relative file paths to absolute URLs.
  if (image.startsWith("/files/")) {
    return `${ERP_IMAGE_BASE_URL.replace(/\/$/, "")}${safeEncodePath(image)}`;
  }

  return image;
}
