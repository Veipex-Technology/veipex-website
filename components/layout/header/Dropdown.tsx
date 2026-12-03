"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import { isActivePath, routes, type NavLinkItem } from "@/lib/navigation";
import { moveFocusInList, NAV_ITEM_SELECTOR } from "./keyboard";
import { NavThumb } from "./NavThumb";
import { ServiceIcon, TechIcon } from "./TechIcon";
import styles from "./Dropdown.module.css";

type DropdownProps = {
  id: string;
  locale: Locale;
  open: boolean;
  items: NavLinkItem[];
  overview?: { label: string; href: string };
  labelledBy: string;
};

/** Technologies and services get their own icons; everything else uses NavThumb. */
function ItemIcon({ item }: { item: NavLinkItem }) {
  if (item.href.startsWith(`${routes.technologies}/`)) {
    return (
      <span className={styles.techTile}>
        <TechIcon label={item.title} />
      </span>
    );
  }

  if (item.href.startsWith(`${routes.services}#`)) {
    return (
      <span className={styles.techTile}>
        <ServiceIcon label={`${item.title} ${item.href.split("#")[1]}`} />
      </span>
    );
  }

  return (
    <NavThumb
      image={item.image}
      icon={item.icon}
      size={item.image ? "md" : "sm"}
    />
  );
}

/** Single-level dropdown panel (image/icon + title links). Open state is owned by DesktopNav. */
export function Dropdown({
  id,
  locale,
  open,
  items,
  overview,
  labelledBy,
}: DropdownProps) {
  const pathname = usePathname();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(NAV_ITEM_SELECTOR),
    );
    if (moveFocusInList(list, document.activeElement, e.key))
      e.preventDefault();
  };

  return (
    <div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      className={styles.panel}
      data-open={open}
      onKeyDown={onKeyDown}
    >
      <ul role="list" className={styles.list}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={localizedPath(locale, item.href)}
              className={styles.link}
              aria-current={
                !item.href.includes("#") &&
                isActivePath(pathname, locale, item.href)
                  ? "page"
                  : undefined
              }
              data-nav-item=""
            >
              <ItemIcon item={item} />
              <span className={styles.title}>{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      {overview ? (
        <Link
          href={localizedPath(locale, overview.href)}
          className={styles.overview}
          data-nav-item=""
        >
          {overview.label}
          <Icon name="arrow" size={16} />
        </Link>
      ) : null}
    </div>
  );
}
