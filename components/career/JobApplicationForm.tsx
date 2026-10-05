"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { PhoneField } from "@/components/ui/form/PhoneField";
import { TextareaField } from "@/components/ui/form/TextareaField";
import { TextField } from "@/components/ui/form/TextField";
import styles from "./JobApplicationForm.module.css";

type JobApplicationFormProps = {
  jobName: string;
  labels: Record<string, string>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function JobApplicationForm({
  jobName,
  labels,
}: JobApplicationFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const selectFile = (candidate?: File) => {
    if (!candidate) return;
    if (
      !ACCEPTED_TYPES.includes(candidate.type) ||
      candidate.size > MAX_FILE_SIZE
    ) {
      setErrors((current) => ({ ...current, resume: labels.invalidFile }));
      return;
    }
    setErrors((current) => ({ ...current, resume: "" }));
    setFile(candidate);
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files[0]);
  };
  const onFileChange = (event: ChangeEvent<HTMLInputElement>) =>
    selectFile(event.target.files?.[0]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("applicant_name") || "").trim();
    const email = String(data.get("email_id") || "").trim();
    const phone = String(data.get("phone_number") || "").trim();
    const nextErrors: Record<string, string> = {};
    if (!name) nextErrors.name = labels.nameRequired;
    if (!email || !EMAIL.test(email)) nextErrors.email = labels.emailInvalid;
    if (!phone) nextErrors.phone = labels.phoneRequired;
    if (!file) nextErrors.resume = labels.invalidFile;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    data.set("job_title", jobName);
    data.set("phone_number", `${data.get("phone_number_code") || ""}${phone}`);
    data.set("resume_attachment", file as File);
    data.delete("phone_number_code");
    setStatus("loading");
    try {
      const response = await fetch("/api/job-applications", {
        method: "POST",
        body: data,
      });
      if (!response.ok) throw new Error(labels.error);
      setStatus("success");
      form.reset();
      setFile(null);
    } catch {
      setErrors({ submit: labels.error });
      setStatus("idle");
    }
  };

  if (status === "success")
    return (
      <div className={styles.success} role="status">
        <span>✓</span>
        <p>{labels.success}</p>
      </div>
    );

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <TextField
        id="application-name"
        name="applicant_name"
        label={labels.name}
        required
        error={errors.name}
        autoComplete="name"
      />
      <TextField
        id="application-email"
        name="email_id"
        label={labels.email}
        type="email"
        required
        error={errors.email}
        autoComplete="email"
        dir="ltr"
      />
      <PhoneField
        id="application-phone"
        name="phone_number"
        label={labels.phone}
        required
        error={errors.phone}
      />
      <div className={styles.fileField}>
        <span className={styles.label}>
          {labels.resume}
          <span className={styles.required}>*</span>
        </span>
        <div
          className={`${styles.dropzone} ${dragging ? styles.dragging : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            name="resume_attachment"
            accept=".pdf,.doc,.docx"
            onChange={onFileChange}
            hidden
          />
          <span className={styles.uploadIcon}>↑</span>
          {file ? (
            <strong>
              {file.name} <small>({Math.round(file.size / 1024)} KB)</small>
            </strong>
          ) : (
            <span>{labels.resumeHelp}</span>
          )}
        </div>
        {file ? (
          <button
            type="button"
            className={styles.remove}
            onClick={() => {
              setFile(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
          >
            {labels.resumeHelp}
          </button>
        ) : null}
        {errors.resume ? (
          <p className={styles.fieldError}>{errors.resume}</p>
        ) : null}
      </div>
      <TextareaField
        id="application-cover"
        name="cover_letter"
        label={labels.coverMessage}
        placeholder={labels.coverPlaceholder}
        rows={6}
      />
      {errors.submit ? (
        <p className={styles.fieldError} role="alert">
          {errors.submit}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={status === "loading"}
      >
        {status === "loading" ? labels.submitting : labels.submit}
      </Button>
    </form>
  );
}
