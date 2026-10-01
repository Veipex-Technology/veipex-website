"use client";

import type { InputHTMLAttributes } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";

type TextFieldProps = Omit<FieldProps, "children"> &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
    type?: "text" | "email" | "tel" | "url" | "search";
  };

/** Single-line input: text, email, url, etc. For phone numbers with a country code, use PhoneField. */
export function TextField({
  label,
  error,
  hint,
  required,
  className,
  type = "text",
  id,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      {({ id: fieldId, describedBy }) => (
        <input
          id={fieldId}
          type={type}
          className={styles.control}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...inputProps}
        />
      )}
    </Field>
  );
}
