"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties } from "react";
import type {
  PartnerCard,
  PartnerCategoryCard,
} from "@/lib/data/partners";
import styles from "./PartnerGallery.module.css";

type PartnerGalleryProps = {
  categories: PartnerCategoryCard[];
  partners: PartnerCard[];
  allLabel: string;
  emptyLabel: string;
  filterAriaLabel: string;
  isRtl: boolean;
};

type Filter = "all" | string;
type Layout = {
  columns: number;
  itemWidth: number;
  itemHeight: number;
  height: number;
};

const ALL_CATEGORY = "all";
const GRID_ID = "partner-gallery-grid";
const ANIMATION_DURATION = 350;

function getColumns(width: number) {
  if (width >= 1200) return 7;
  if (width >= 640) return 2;
  return 4;
}

function getGap(width: number) {
  return width >= 1200 ? 36 : 10;
}

export default function PartnerGallery({
  categories,
  partners,
  allLabel,
  emptyLabel,
  filterAriaLabel,
  isRtl,
}: PartnerGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<Filter>(ALL_CATEGORY);
  const [hiddenNames, setHiddenNames] = useState<Set<string>>(new Set());
  const [returningNames, setReturningNames] = useState<Set<string>>(new Set());
  const [focusedTab, setFocusedTab] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [layout, setLayout] = useState<Layout>({
    columns: 2,
    itemWidth: 0,
    itemHeight: 0,
    height: 0,
  });
  const gridRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousSlots = useRef(
    new Map<string, { column: number; row: number; rowOffset: number }>(),
  );
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visibleCategories = useMemoCategories(categories, partners);
  const tabs = [
    { key: ALL_CATEGORY, label: allLabel },
    ...visibleCategories.map((category) => ({
      key: category.name,
      label: category.partner_category || category.name,
    })),
  ];
  const matches = useCallback(
    (partner: PartnerCard, filter: Filter) =>
      filter === ALL_CATEGORY || partner.assigned_to_category === filter,
    [],
  );
  const visiblePartners = useMemo(
    () => partners.filter((partner) => matches(partner, activeCategory)),
    [activeCategory, matches, partners],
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

  if (!categories.length || !partners.length) {
    return <p className={styles.empty}>{emptyLabel}</p>;
  }

  function selectCategory(category: Filter) {
    if (category === activeCategory) return;
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
    if (returnTimeout.current) clearTimeout(returnTimeout.current);

    const currentSlots = new Map<
      string,
      { column: number; row: number; rowOffset: number }
    >();
    partners
      .filter((partner) => matches(partner, activeCategory))
      .forEach((partner, index) => {
        const row = Math.floor(index / layout.columns);
        const currentVisibleCount = partners.filter((item) =>
          matches(item, activeCategory),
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
        partners
          .filter((partner) => matches(partner, category))
          .filter((partner) => hiddenNames.has(partner.name))
          .map((partner) => partner.name),
      ),
    );
    setHiddenNames(new Set());
    setActiveCategory(category);

    hideTimeout.current = setTimeout(() => {
      setHiddenNames(
        new Set(
          partners
            .filter((partner) => !matches(partner, category))
            .map((partner) => partner.name),
        ),
      );
    }, ANIMATION_DURATION);
    returnTimeout.current = setTimeout(
      () => setReturningNames(new Set()),
      20,
    );
  }

  function moveFocus(index: number) {
    const nextIndex = (index + tabs.length) % tabs.length;
    setFocusedTab(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  function slotStyle(
    column: number,
    row: number,
    rowOffset: number,
  ): CSSProperties {
    return {
      "--column": column,
      "--row": row,
      "--row-offset": `${rowOffset}px`,
      "--item-w": `${layout.itemWidth}px`,
      "--item-h": `${layout.itemHeight}px`,
      "--gap": `${getGap(gridRef.current?.clientWidth ?? 0)}px`,
    } as CSSProperties;
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.tabs} role="tablist" aria-label={filterAriaLabel}>
        {tabs.map((tab, index) => (
          <button
            key={tab.key}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            tabIndex={focusedTab === index ? 0 : -1}
            aria-selected={activeCategory === tab.key}
            aria-controls={GRID_ID}
            className={activeCategory === tab.key ? styles.activeTab : undefined}
            onClick={() => selectCategory(tab.key)}
            onFocus={() => setFocusedTab(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                const direction = event.key === "ArrowRight" ? 1 : -1;
                moveFocus(index + (isRtl ? -direction : direction));
              } else if (event.key === "Home") {
                event.preventDefault();
                moveFocus(0);
              } else if (event.key === "End") {
                event.preventDefault();
                moveFocus(tabs.length - 1);
              }
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        ref={gridRef}
        className={`${styles.grid} ${isInView ? styles.inView : ""}`}
        id={GRID_ID}
        role="tabpanel"
        aria-live="polite"
        aria-label={filterAriaLabel}
        style={{ height: layout.height }}
      >
        {partners.map((partner) => {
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
          const partnerName = partner.custom_title || partner.name;

          return (
            <div
              className={className}
              key={partner.name}
              aria-label={partnerName}
              tabIndex={isVisible ? 0 : -1}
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
                {partner.logo ? (
                  <img src={partner.logo} alt={partnerName} loading="lazy" />
                ) : (
                  <span aria-hidden="true">{partnerName.charAt(0)}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function useMemoCategories(
  categories: PartnerCategoryCard[],
  partners: PartnerCard[],
) {
  return categories.filter((category) =>
    partners.some(
      (partner) => partner.assigned_to_category === category.name,
    ),
  );
}
