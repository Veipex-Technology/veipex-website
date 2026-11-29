"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./OnboardingAccordion.module.css";

type OnboardingStep = {
  label: string;
  title: string;
  bullets: string[];
};

export function OnboardingAccordion({ steps }: { steps: OnboardingStep[] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className={styles.accordion}>
      {steps.map((step, index) => {
        const isOpen = index === openIndex;
        const panelId = `partner-step-panel-${index}`;
        const buttonId = `partner-step-button-${index}`;

        return (
          <div className={`${styles.item} ${isOpen ? styles.open : ""}`} key={step.label}>
            <h3 className={styles.heading}>
              <button
                id={buttonId}
                className={styles.trigger}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span className={styles.stepLabel}>{step.label}</span>
                <span className={styles.stepTitle}>{step.title}</span>
                <Icon name="chevronDown" size={18} className={styles.chevron} />
              </button>
            </h3>
            <div
              id={panelId}
              className={styles.panel}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
            >
              <ul>
                {step.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
