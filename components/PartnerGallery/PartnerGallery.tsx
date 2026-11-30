"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Partner } from "./partners";
import styles from "./PartnerGallery.module.css";

type Filter = "all" | 0 | 1 | 2 | 3;
type Layout = {
  columns: number;
  itemWidth: number;
  itemHeight: number;
  height: number;
};

type PartnerGalleryProps = {
  partners: Partner[];
};

const ANIMATION_DURATION = 350;
function getColumns(width: number) {
  if (width >= 1200) return 7;
  if (width >= 640) return 2;
  return 4;
}

function getGap(width: number) {
  return width >= 1200 ? 36 : 10;
}

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: 0, label: "Channel Partners" },
  { value: 1, label: "Technology Partners" },
  { value: 2, label: "Connectivity Partners" },
  { value: 3, label: "Business Partners" },
];

export function PartnerGallery({ partners: partnerList }: PartnerGalleryProps) {
  const [active, setActive] = useState<Filter>("all");
  const [hiddenNames, setHiddenNames] = useState<Set<string>>(new Set());
  const [returningNames, setReturningNames] = useState<Set<string>>(new Set());
  const [focusedFilter, setFocusedFilter] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [layout, setLayout] = useState<Layout>({
    columns: 2,
    itemWidth: 0,
    itemHeight: 0,
    height: 0,
  });
  const gridRef = useRef<HTMLDivElement>(null);
  const filterRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousSlots = useRef(
    new Map<string, { column: number; row: number; rowOffset: number }>(),
  );
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const matches = useCallback(
    (partner: Partner, filter: Filter) =>
      filter === "all" || partner.tag === filter,
    [],
  );
  const visiblePartners = partnerList.filter((partner) =>
    matches(partner, active),
  );

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const updateLayout = () => {
      const width = grid.clientWidth;
      const columns = getColumns(width);
      const gap = getGap(width);
      const itemWidth = Math.max(0, (width - gap * (columns - 1)) / columns);
      const itemHeight = itemWidth * (3 / 7);
      const rows = Math.ceil(visiblePartners.length / columns);
      setLayout({
        columns,
        itemWidth,
        itemHeight,
        height: rows ? rows * itemHeight + (rows - 1) * gap : 0,
      });
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [visiblePartners.length]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (!("IntersectionObserver" in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
      if (returnTimeout.current) clearTimeout(returnTimeout.current);
    },
    [],
  );

  useLayoutEffect(() => {
    if (!previousSlots.current.size) return;
    const nextSlots = new Map<
      string,
      { column: number; row: number; rowOffset: number }
    >();
    visiblePartners.forEach((partner, index) => {
      const row = Math.floor(index / layout.columns);
      const itemsInRow = Math.min(
        layout.columns,
        visiblePartners.length - row * layout.columns,
      );
      nextSlots.set(partner.name, {
        column: index % layout.columns,
        row,
        rowOffset:
          ((layout.columns - itemsInRow) *
            (layout.itemWidth + getGap(gridRef.current?.clientWidth ?? 0))) /
            2,
      });
    });
    previousSlots.current = nextSlots;
  }, [layout.columns, visiblePartners]);

  const selectFilter = (filter: Filter) => {
    if (filter === active) return;
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
    if (returnTimeout.current) clearTimeout(returnTimeout.current);

    const currentSlots = new Map<
      string,
      { column: number; row: number; rowOffset: number }
    >();
    partnerList
      .filter((partner) => matches(partner, active))
      .forEach((partner, index) => {
        const row = Math.floor(index / layout.columns);
        const currentVisibleCount = partnerList.filter((item) =>
          matches(item, active),
        ).length;
        const itemsInRow = Math.min(
          layout.columns,
          currentVisibleCount - row * layout.columns,
        );
        currentSlots.set(partner.name, {
          column: index % layout.columns,
          row,
          rowOffset:
            ((layout.columns - itemsInRow) *
              (layout.itemWidth + getGap(gridRef.current?.clientWidth ?? 0))) /
              2,
        });
      });
    previousSlots.current = currentSlots;

    setReturningNames(
      new Set(
        partnerList
          .filter((partner) => matches(partner, filter))
          .filter((partner) => hiddenNames.has(partner.name))
          .map((partner) => partner.name),
      ),
    );
    setHiddenNames(new Set());
    setActive(filter);

    hideTimeout.current = setTimeout(() => {
      setHiddenNames(
        new Set(
          partnerList
            .filter((partner) => !matches(partner, filter))
            .map((partner) => partner.name),
        ),
      );
    }, ANIMATION_DURATION);
    returnTimeout.current = setTimeout(
      () => setReturningNames(new Set()),
      20,
    );
  };

  const moveFocus = (index: number) => {
    const nextIndex = (index + filters.length) % filters.length;
    setFocusedFilter(nextIndex);
    filterRefs.current[nextIndex]?.focus();
  };

  const slotStyle = (
    column: number,
    row: number,
    rowOffset: number,
  ): CSSProperties =>
    ({
      "--column": column,
      "--row": row,
      "--row-offset": `${rowOffset}px`,
      "--item-w": `${layout.itemWidth}px`,
      "--item-h": `${layout.itemHeight}px`,
      "--gap": `${getGap(gridRef.current?.clientWidth ?? 0)}px`,
    }) as CSSProperties;

  return (
    <section className={styles.gallery} aria-labelledby="partner-gallery-title">
      <div className={styles.inner}>
        <h2 id="partner-gallery-title" className={styles.heading}>
          Partner Logos
        </h2>
        <div className={styles.tabs} role="group" aria-label="Gallery filter">
          {filters.map((filter, index) => (
            <button
              key={String(filter.value)}
              ref={(element) => {
                filterRefs.current[index] = element;
              }}
              type="button"
              role="button"
              tabIndex={focusedFilter === index ? 0 : -1}
              aria-pressed={active === filter.value}
              className={active === filter.value ? styles.activeTab : undefined}
              onClick={() => selectFilter(filter.value)}
              onFocus={() => setFocusedFilter(index)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                  event.preventDefault();
                  moveFocus(index + 1);
                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                  event.preventDefault();
                  moveFocus(index - 1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  moveFocus(0);
                } else if (event.key === "End") {
                  event.preventDefault();
                  moveFocus(filters.length - 1);
                } else if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectFilter(filter.value);
                }
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div
          ref={gridRef}
          id="partner-gallery-grid"
          className={`${styles.grid} ${isInView ? styles.inView : ""}`}
          role="tabpanel"
          aria-live="polite"
          aria-label="Partner logos"
          style={{ height: layout.height }}
        >
          {partnerList.map((partner) => {
            const visibleIndex = visiblePartners.findIndex(
              (visiblePartner) => visiblePartner.name === partner.name,
            );
            const isVisible = visibleIndex !== -1;
            const previousSlot = previousSlots.current.get(partner.name);
            const className = [
              styles.card,
              isVisible ? styles.visible : styles.exiting,
              hiddenNames.has(partner.name) ? styles.hidden : "",
              returningNames.has(partner.name) ? styles.returning : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <article
                className={className}
                key={partner.name}
                tabIndex={isVisible ? 0 : -1}
                aria-label={partner.name}
                style={slotStyle(
                  isVisible
                    ? visibleIndex % layout.columns
                    : previousSlot?.column ?? 0,
                  isVisible
                    ? Math.floor(visibleIndex / layout.columns)
                    : previousSlot?.row ?? 0,
                  isVisible
                    ? ((layout.columns -
                        Math.min(
                          layout.columns,
                          visiblePartners.length -
                            Math.floor(visibleIndex / layout.columns) *
                              layout.columns,
                        )) *
                        (layout.itemWidth +
                          getGap(gridRef.current?.clientWidth ?? 0))) /
                        2
                    : previousSlot?.rowOffset ?? 0,
                )}
              >
                <div className={styles.logoArea}>
                  <Image
                    src={partner.logo}
                    alt={partner.name}
                    fill
                    sizes="(max-width: 639px) 50vw, (max-width: 1199px) 25vw, 14vw"
                    loading="lazy"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
