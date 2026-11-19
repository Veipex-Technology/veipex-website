"use client";

import { useState, type FormEvent } from "react";
import styles from "./DatasheetCta.module.css";

type DatasheetCtaProps = {
  productName: string;
  fileUrl: string;
};

function triggerDownload(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  link.target = "_blank";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function DatasheetCta({ productName, fileUrl }: DatasheetCtaProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError("");

    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/lead-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? "").trim(),
          email: String(data.get("email") ?? "").trim(),
          company: String(data.get("company") ?? "").trim(),
          phone: String(data.get("phone") ?? "").trim(),
          productName,
          fileUrl,
        }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        downloadUrl?: string;
        error?: string;
      };
      if (!response.ok || !result.ok || !result.downloadUrl) {
        throw new Error(result.error || "We could not start the download.");
      }

      triggerDownload(result.downloadUrl);
      setStatus("success");
      setOpen(false);
    } catch (submitError) {
      setStatus("error");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We could not process your request. Please try again.",
      );
    }
  };

  return (
    <section className={styles.card} aria-labelledby="datasheet-cta-title">
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M5 3.5h9l5 5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
        <path d="M14 3.5V9h5M12 11v6M9.5 14.5 12 17l2.5-2.5" />
      </svg>
      <h2 id="datasheet-cta-title">Get the full datasheet</h2>
      <p>
        Download the complete technical overview as a PDF to share with your
        team.
      </p>
      <button type="button" className={styles.downloadButton} onClick={() => setOpen(true)}>
        Download PDF
      </button>
      {status === "success" ? (
        <p className={styles.success} role="status">
          Your datasheet download has started.
        </p>
      ) : null}
      {open ? (
        <div className={styles.modalBackdrop} role="presentation">
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="datasheet-form-title"
          >
            <button
              type="button"
              className={styles.close}
              onClick={() => setOpen(false)}
              aria-label="Close form"
            >
              ×
            </button>
            <h2 id="datasheet-form-title">Download the datasheet</h2>
            <form onSubmit={onSubmit}>
              <label>
                Name
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                Email
                <input name="email" type="email" required autoComplete="email" />
              </label>
              <label>
                Company
                <input name="company" required autoComplete="organization" />
              </label>
              <label>
                Phone
                <input name="phone" type="tel" required autoComplete="tel" />
              </label>
              {status === "error" ? (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              ) : null}
              <button type="submit" className={styles.submit} disabled={status === "loading"}>
                {status === "loading" ? "Downloading..." : "Download PDF"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}
