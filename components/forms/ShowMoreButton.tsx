"use client";

import { useState } from "react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { LeadCaptureModal, type LeadCaptureLabels } from "./LeadCaptureModal";

type ShowMoreButtonProps = {
  resource: string;
  triggerLabel: string;
  labels: LeadCaptureLabels;
  variant?: ButtonVariant;
};

/** "Show more" trigger for product sub-item pages: opens the lead-capture popup and starts a PDF download on success. */
export function ShowMoreButton({
  resource,
  triggerLabel,
  labels,
  variant = "secondary",
}: ShowMoreButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        icon="download"
        iconPosition="leading"
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
      </Button>
      <LeadCaptureModal
        open={open}
        onClose={() => setOpen(false)}
        resource={resource}
        labels={labels}
      />
    </>
  );
}
