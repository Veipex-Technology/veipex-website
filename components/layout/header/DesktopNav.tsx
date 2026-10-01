"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { Icon } from "@/components/ui/Icon";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import { isActivePath, routes, type NavItem } from "@/lib/navigation";
import { Dropdown } from "./Dropdown";
import { NAV_ITEM_SELECTOR } from "./keyboard";
import { MegaMenu } from "./MegaMenu";
import styles from "./DesktopNav.module.css";

export type MegaMenuLabels = {
  categories: string;
  items: string;
  subItems: string;
  allProducts: string;
};

type DesktopNavProps = {
  locale: Locale;
  items: NavItem[];
  label: string;
  menuLabels: MegaMenuLabels;
};

const CLOSE_DELAY_MS = 180;

function isItemActive(item: NavItem, pathname: string | null, locale: Locale) {
  if (item.kind === "link" || item.kind === "mega")
    return isActivePath(pathname, locale, item.href);
  return [...item.items.map((i) => i.href), item.overview?.href]
    .filter((href): href is string => !!href && !href.includes("#"))
    .some((href) => isActivePath(pathname, locale, href));
}

/**
 * Desktop navigation bar. Uses the disclosure pattern (button + aria-expanded) for submenus:
 * hover (mouse), click/Enter/Space toggle, ArrowDown opens and focuses the first entry, Escape closes.
 */
export function DesktopNav({
  locale,
  items,
  label,
  menuLabels,
}: DesktopNavProps) {
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const focusOnOpen = useRef(false);
  const triggers = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => setOpenId(null), [pathname]);

  useEffect(() => {
    if (!openId) return;
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      document
        .getElementById(`nav-panel-${openId}`)
        ?.querySelector<HTMLElement>(NAV_ITEM_SELECTOR)
        ?.focus();
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openId]);

  const open = (id: string) => {
    window.clearTimeout(closeTimer.current);
    setOpenId(id);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(
      () => setOpenId(null),
      CLOSE_DELAY_MS,
    );
  };

  const onItemKeyDown = (id: string) => (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === "Escape" && openId === id) {
      e.preventDefault();
      setOpenId(null);
      triggers.current.get(id)?.focus();
    }
  };

  const onTriggerKeyDown =
    (id: string) => (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        focusOnOpen.current = true;
        if (openId === id) {
          focusOnOpen.current = false;
          document
            .getElementById(`nav-panel-${id}`)
            ?.querySelector<HTMLElement>(NAV_ITEM_SELECTOR)
            ?.focus();
        } else open(id);
      }
    };

  // Close when keyboard focus moves to something outside this item (null targets are handled by pointerdown)
  const onItemBlur = (id: string) => (e: FocusEvent<HTMLLIElement>) => {
    const next = e.relatedTarget as Node | null;
    if (next && !e.currentTarget.contains(next) && openId === id)
      setOpenId(null);
  };

  return (
    <nav ref={navRef} aria-label={label} className={styles.nav}>
      <ul role="list" className={styles.list}>
        {items.map((item) => {
          const active = isItemActive(item, pathname, locale);

          if (item.kind === "link") {
            return (
              <li key={item.id} className={styles.item}>
                <Link
                  href={localizedPath(locale, item.href)}
                  className={styles.trigger}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          }

          const isOpen = openId === item.id;
          const panelId = `nav-panel-${item.id}`;
          const triggerId = `nav-trigger-${item.id}`;

          return (
            <li
              key={item.id}
              className={`${styles.item} ${item.kind === "mega" ? styles.static : ""}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && open(item.id)}
              onPointerLeave={(e) =>
                e.pointerType === "mouse" && scheduleClose()
              }
              onKeyDown={onItemKeyDown(item.id)}
              onBlur={onItemBlur(item.id)}
            >
              <button
                ref={(el) => {
                  if (el) triggers.current.set(item.id, el);
                }}
                id={triggerId}
                type="button"
                className={styles.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                data-active={active || undefined}
                onClick={() => (isOpen ? setOpenId(null) : open(item.id))}
                onKeyDown={onTriggerKeyDown(item.id)}
              >
                {item.label}
                <Icon name="chevronDown" size={16} className={styles.caret} />
              </button>

              {item.kind === "mega" ? (
                <MegaMenu
                  id={panelId}
                  labelledBy={triggerId}
                  locale={locale}
                  open={isOpen}
                  tree={item.tree}
                  labels={{
                    categories: menuLabels.categories,
                    items: menuLabels.items,
                    subItems: menuLabels.subItems,
                    overview: menuLabels.allProducts,
                    overviewHref: routes.products,
                  }}
                />
              ) : (
                <Dropdown
                  id={panelId}
                  labelledBy={triggerId}
                  locale={locale}
                  open={isOpen}
                  items={item.items}
                  overview={item.overview}
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
