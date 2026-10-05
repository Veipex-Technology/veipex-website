"use client";

import { useId, useState } from "react";
import { Icon } from "./Icon";
import styles from "./Accordion.module.css";

export type AccordionItemData = {
  id: string;
  question: string;
  answer: string;
};

type AccordionProps = {
  items: AccordionItemData[];
  /** Allow more than one panel open at once. Defaults to single-open (FAQ-style). */
  allowMultiple?: boolean;
  defaultOpenId?: string;
  variant?: "default" | "list";
  className?: string;
};

export function Accordion({
  items,
  allowMultiple = false,
  defaultOpenId,
  variant = "default",
  className,
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(
    new Set(defaultOpenId ? [defaultOpenId] : []),
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = allowMultiple ? new Set(prev) : new Set<string>();
      if (prev.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      className={`${styles.accordion} ${variant === "list" ? styles.listVariant : ""} ${className ?? ""}`}
    >
      {items.map((item) => (
        <AccordionRow
          key={item.id}
          item={item}
          open={openIds.has(item.id)}
          onToggle={() => toggle(item.id)}
        />
      ))}
    </div>
  );
}

function AccordionRow({
  item,
  open,
  onToggle,
}: {
  item: AccordionItemData;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  const buttonId = useId();

  return (
    <div className={styles.item} data-open={open}>
      <h3 className={styles.heading}>
        <button
          id={buttonId}
          type="button"
          className={styles.trigger}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span dangerouslySetInnerHTML={{ __html: item.question }} />
          <Icon name="chevronDown" size={20} className={styles.caret} />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={styles.panelOuter}
      >
        <div className={styles.panelInner}>
          <div
            className={styles.answer}
            dangerouslySetInnerHTML={{ __html: item.answer }}
          />
        </div>
      </div>
    </div>
  );
}
