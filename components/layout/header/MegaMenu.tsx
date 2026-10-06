"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import type { MenuNode } from "@/lib/content/types";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import { isActivePath, productHref } from "@/lib/navigation";
import {
  inlineDirection,
  moveFocusInList,
  NAV_ITEM_SELECTOR,
} from "./keyboard";
import { NavThumb } from "./NavThumb";
import styles from "./MegaMenu.module.css";

type MegaMenuProps = {
  id: string;
  locale: Locale;
  open: boolean;
  tree: MenuNode[];
  labelledBy: string;
  labels: {
    categories: string;
    items: string;
    subItems: string;
    overview: string;
    overviewHref: string;
  };
};

const HOVER_INTENT_MS = 110;

/**
 * Three-column flyout: Category → Item → Sub-Item (leaf links).
 * Hover or focus on a column entry reveals its children in the next column.
 */
export function MegaMenu({
  id,
  locale,
  open,
  tree,
  labelledBy,
  labels,
}: MegaMenuProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);

  const category = tree[categoryIndex] ?? tree[0];
  const items = category?.children ?? [];
  const item = items[itemIndex] ?? items[0];
  const subItems = item?.children ?? [];

  const selectCategory = (index: number) => {
    if (index === categoryIndex) return;
    setCategoryIndex(index);
    setItemIndex(0);
  };

  // Delay hover selection slightly so diagonal pointer moves toward the next column don't switch rows
  const hoverSelect = (select: () => void) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = window.setTimeout(select, HOVER_INTENT_MS);
    },
    onPointerLeave: () => window.clearTimeout(hoverTimer.current),
  });

  const column = (level: number) =>
    Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(
        `[data-level="${level}"] ${NAV_ITEM_SELECTOR}`,
      ) ?? [],
    );

  const focusColumn = (level: number) => {
    const entries = column(level);
    (
      entries.find((el) => el.getAttribute("aria-expanded") === "true") ??
      entries[0]
    )?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const level = Number(
      target.closest<HTMLElement>("[data-level]")?.dataset.level ?? -1,
    );
    if (level < 0) return;

    if (moveFocusInList(column(level), target, e.key)) {
      e.preventDefault();
      return;
    }
    const direction = inlineDirection(e.key);
    if (direction === "forward" && level < 2) {
      e.preventDefault();
      focusColumn(level + 1);
    } else if (direction === "back" && level > 0) {
      e.preventDefault();
      focusColumn(level - 1);
    }
  };

  return (
    <div
      id={id}
      ref={panelRef}
      role="region"
      aria-labelledby={labelledBy}
      className={styles.panel}
      data-open={open}
      onKeyDown={onKeyDown}
    >
      <div className={styles.columns}>
        <div className={styles.column} data-level="0">
          <p className={styles.columnTitle} id={`${id}-l1`}>
            {labels.categories}
          </p>
          <ul role="list" aria-labelledby={`${id}-l1`} className={styles.list}>
            {tree.map((node, index) => (
              <li key={node.slug}>
                <button
                  type="button"
                  className={styles.entry}
                  aria-expanded={index === categoryIndex}
                  aria-controls={`${id}-l2`}
                  data-nav-item=""
                  onClick={() => selectCategory(index)}
                  onFocus={() => selectCategory(index)}
                  {...hoverSelect(() => selectCategory(index))}
                >
                  <NavThumb image={node.image} icon={node.icon} />
                  <span className={styles.entryTitle}>{node.title}</span>
                  <Icon name="chevron" size={16} className={styles.chevron} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.column} data-level="1" id={`${id}-l2`}>
          <p className={styles.columnTitle}>
            {category?.title ?? labels.items}
          </p>
          <ul role="list" className={styles.list}>
            {items.map((node, index) => (
              <li key={node.slug}>
                <button
                  type="button"
                  className={styles.entry}
                  aria-expanded={index === itemIndex}
                  aria-controls={`${id}-l3`}
                  data-nav-item=""
                  onClick={() => setItemIndex(index)}
                  onFocus={() => setItemIndex(index)}
                  {...hoverSelect(() => setItemIndex(index))}
                >
                  <NavThumb image={node.image} icon={node.icon} />
                  <span className={styles.entryTitle}>{node.title}</span>
                  <Icon name="chevron" size={16} className={styles.chevron} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div
          className={`${styles.column} ${styles.leafColumn}`}
          data-level="2"
          id={`${id}-l3`}
        >
          <p className={styles.columnTitle}>{item?.title ?? labels.subItems}</p>
          <ul role="list" className={styles.leafGrid}>
            {category && item
              ? subItems.map((node) => {
                  const href = productHref(category.slug, item.slug, node.slug);
                  return (
                    <li key={node.slug}>
                      <Link
                        href={localizedPath(locale, href)}
                        // Leaf lists can be large; avoid prefetching every product page when the menu opens
                        prefetch={false}
                        className={styles.leaf}
                        aria-current={
                          isActivePath(pathname, locale, href)
                            ? "page"
                            : undefined
                        }
                        data-nav-item=""
                      >
                        <div className={styles.leafImageFrame}>
                          <NavThumb
                            image={node.image}
                            icon={node.icon}
                            size="lg"
                            imageVariant="plain"
                          />
                        </div>
                        <span className={styles.leafTitle}>{node.title}</span>
                        {node.description ? (
                          <div
                            className={styles.leafDescription}
                            dangerouslySetInnerHTML={{
                              __html: node.description,
                            }}
                          />
                        ) : null}
                      </Link>
                    </li>
                  );
                })
              : null}
          </ul>
        </div>
      </div>

      <div className={styles.footer}>
        <Link
          href={localizedPath(locale, labels.overviewHref)}
          className={styles.overview}
        >
          {labels.overview}
          <Icon name="arrow" size={16} />
        </Link>
      </div>
    </div>
  );
}
