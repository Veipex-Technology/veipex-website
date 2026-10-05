"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Field, type FieldProps } from "./Field";
import type { SelectOption } from "./SelectField";
import styles from "./MultiSelectField.module.css";

type MultiSelectFieldProps = Omit<FieldProps, "children"> & {
  id?: string;
  name: string;
  options: SelectOption[];
  placeholder?: string;
  defaultValue?: string[];
};

export function MultiSelectField({
  label,
  error,
  hint,
  required,
  className,
  name,
  options,
  placeholder = "Select options",
  defaultValue = [],
  id,
}: MultiSelectFieldProps) {
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const toggleOption = (value: string) => {
    setSelected((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

  const selectedLabels = options
    .filter((option) => selected.includes(option.value))
    .map((option) => option.label);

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
        <div className={styles.container} ref={containerRef}>
          <button
            id={fieldId}
            type="button"
            className={styles.trigger}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-describedby={describedBy}
            aria-invalid={!!error}
            onClick={() => setOpen((current) => !current)}
          >
            <span
              className={
                selectedLabels.length ? styles.value : styles.placeholder
              }
            >
              {selectedLabels.length ? selectedLabels.join(", ") : placeholder}
            </span>
            {selected.length ? (
              <span className={styles.count} aria-hidden="true">
                {selected.length}
              </span>
            ) : null}
            <Icon name="chevronDown" size={18} className={styles.caret} />
          </button>
          {selected.map((value) => (
            <input key={value} type="hidden" name={name} value={value} />
          ))}
          {open ? (
            <div
              className={styles.menu}
              role="listbox"
              aria-multiselectable="true"
              aria-labelledby={fieldId}
            >
              {options.length ? (
                options.map((option) => (
                  <label className={styles.option} key={option.value}>
                    <input
                      type="checkbox"
                      value={option.value}
                      checked={selected.includes(option.value)}
                      onChange={() => toggleOption(option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))
              ) : (
                <span className={styles.empty}>No options available</span>
              )}
            </div>
          ) : null}
        </div>
      )}
    </Field>
  );
}
