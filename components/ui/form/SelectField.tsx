"use client";

import type { SelectHTMLAttributes } from "react";
import { Icon } from "@/components/ui/Icon";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";
import selectStyles from "./SelectField.module.css";

export type SelectOption = { value: string; label: string };

type SelectFieldProps = Omit<FieldProps, "children"> &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
    options: SelectOption[];
    placeholder?: string;
  };

export function SelectField({
  label,
  error,
  hint,
  required,
  className,
  options,
  placeholder,
  id,
  ...rest
}: SelectFieldProps) {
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
        <span className={selectStyles.wrapper}>
          <select
            id={fieldId}
            className={`${styles.control} ${selectStyles.select}`}
            required={required}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            defaultValue={rest.defaultValue ?? (placeholder ? "" : undefined)}
            {...rest}
          >
            {placeholder ? (
              <option value="" disabled>
                {placeholder}
              </option>
            ) : null}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={18} className={selectStyles.caret} />
        </span>
      )}
    </Field>
  );
}
