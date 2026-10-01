"use client";

import type { TextareaHTMLAttributes } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";

type TextareaFieldProps = Omit<FieldProps, "children"> &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">;

export function TextareaField({
  label,
  error,
  hint,
  required,
  className,
  rows = 5,
  id,
  ...rest
}: TextareaFieldProps) {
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
        <textarea
          id={fieldId}
          rows={rows}
          className={styles.control}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...rest}
        />
      )}
    </Field>
  );
}
