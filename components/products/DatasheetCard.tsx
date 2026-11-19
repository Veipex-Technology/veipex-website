"use client";

import { useState } from "react";
import {
  LeadCaptureModal,
  type LeadCaptureLabels,
} from "@/components/forms/LeadCaptureModal";
import styles from "./DatasheetCard.module.css";

type DatasheetCardProps = {
  sheetUrl: string | null | undefined;
  resource: string;
  cardLabels: {
    title: string;
    description: string;
    button: string;
  };
  modalLabels: LeadCaptureLabels;
};

export function DatasheetCard({
  sheetUrl,
  resource,
  cardLabels,
  modalLabels,
}: DatasheetCardProps) {
  const fileUrl = sheetUrl?.trim() ?? "";
  const [open, setOpen] = useState(false);
  if (!fileUrl) return null;

  return (
    <>
      <section className={styles.card} aria-labelledby="datasheet-card-title">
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
        <h2 id="datasheet-card-title">{cardLabels.title}</h2>
        <p>{cardLabels.description}</p>
        <button
          type="button"
          className={styles.downloadButton}
          onClick={() => setOpen(true)}
        >
          {cardLabels.button}
        </button>
      </section>
      <LeadCaptureModal
        open={open}
        onClose={() => setOpen(false)}
        resource={resource}
        sheet_url={fileUrl}
        labels={modalLabels}
      />
    </>
  );
}
