"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { MissionVisionValueItem } from "@/lib/data/about";
import type { Locale } from "@/lib/i18n/config";
import styles from "./CoreValues.module.css";

// One icon per highlight, matched by position.
const ROW_ICONS: IconName[] = ["shield", "wrench", "handshake"];

export type CoreValuesProps = {
  item: MissionVisionValueItem;
  locale: Locale;
};

export function CoreValues({ item, locale }: CoreValuesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // Marks the section revealed once it enters the viewport.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!("IntersectionObserver" in window)) {
      root.setAttribute("data-revealed", "");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        root.setAttribute("data-revealed", "");
        observer.disconnect();
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // Moves the anchor node to the hovered or focused row.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const rows = Array.from(rail.querySelectorAll<HTMLElement>("[data-row]"));
    let active: HTMLElement | undefined = rows[0];

    // offsetTop is used because it ignores transforms applied during reveal.
    const place = (row: HTMLElement) => {
      const list = row.parentElement;
      const top = (list?.offsetTop ?? 0) + row.offsetTop + row.offsetHeight / 2;
      rail.style.setProperty("--node-y", `${top}px`);
    };

    const onActivate = (event: Event) => {
      active = event.currentTarget as HTMLElement;
      place(active);
    };
    const onResize = () => {
      if (active) place(active);
    };

    rows.forEach((row) => {
      row.addEventListener("pointerenter", onActivate);
      row.addEventListener("focus", onActivate);
    });
    window.addEventListener("resize", onResize);
    if (active) place(active);

    return () => {
      rows.forEach((row) => {
        row.removeEventListener("pointerenter", onActivate);
        row.removeEventListener("focus", onActivate);
      });
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={`section ${styles.root}`}
      aria-labelledby="about-core-values-title"
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.content}>
          <div className={styles.intro}>
            <span className={styles.chip}>
              <Icon name={item.icon} size={16} className={styles.chipIcon} />
              {item.tag}
            </span>
            {/* <h2 id="about-core-values-title" className={styles.title}>
              {item.title}
            </h2>
            <p className={styles.description}>{item.description}</p> */}
          </div>

          <div ref={railRef} className={styles.rail}>
            <span className={styles.anchorLine} aria-hidden="true" />
            <span className={styles.node} aria-hidden="true" />
            <ol className={styles.list}>
              {item.highlights.map((highlight, index) => {
                const rowIcon = ROW_ICONS[index] ?? "check";
                return (
                  <li
                    key={index}
                    className={styles.row}
                    data-row
                    tabIndex={0}
                    style={{ "--i": index } as CSSProperties}
                  >
                    <span className={styles.rowIconWrap} aria-hidden="true">
                      <Icon name={rowIcon} size={22} />
                    </span>
                    <span className={styles.text}>{highlight}</span>
                    <span className={styles.line} aria-hidden="true" />
                    <span className={styles.progress} aria-hidden="true" />
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div
          className={styles.imagePlaceholder}
          role="img"
          aria-label={
            locale === "ar"
              ? "عنصر نائب للصورة لقيمنا"
              : "Image placeholder for our values"
          }
        >
          <span className={styles.placeholderFrame} aria-hidden="true">
            <span className={styles.placeholderMountain} />
            <span className={styles.placeholderSun} />
          </span>
          <span className={styles.placeholderLabel}>
            {locale === "ar" ? "مساحة الصورة" : "Image placeholder"}
          </span>
        </div>
      </div>
    </section>
  );
}
