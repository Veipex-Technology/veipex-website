"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { MenuNode } from "@/lib/content/types";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import {
  isActivePath,
  productHref,
  routes,
  type NavItem,
  type NavLinkItem,
} from "@/lib/navigation";
import { NavThumb } from "./NavThumb";
import styles from "./MobileNav.module.css";

type MobileNavProps = {
  id: string;
  open: boolean;
  onClose: () => void;
  locale: Locale;
  items: NavItem[];
  labels: { mainNav: string; closeMenu: string; allProducts: string };
  header: ReactNode;
  footer: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** Off-canvas drawer with nested accordions (native <details>), sliding from the inline-end edge. */
export function MobileNav({
  id,
  open,
  onClose,
  locale,
  items,
  labels,
  header,
  footer,
}: MobileNavProps) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !drawerRef.current) return;
    // Keep focus inside the drawer while it's open
    const focusables = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((el) => el.offsetParent !== null);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  const linkProps = (href: string) => ({
    href: localizedPath(locale, href),
    "aria-current":
      !href.includes("#") && isActivePath(pathname, locale, href)
        ? ("page" as const)
        : undefined,
  });

  const renderLinks = (links: NavLinkItem[]) => (
    <ul role="list" className={styles.subList}>
      {links.map((link) => (
        <li key={link.href}>
          <Link {...linkProps(link.href)} className={styles.subLink}>
            <NavThumb image={link.image} icon={link.icon} size="sm" />
            <span>{link.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  // Renders any depth; nodes without children become links to their full product path
  const renderTree = (nodes: MenuNode[], path: string[] = []): ReactNode => (
    <ul role="list" className={styles.subList}>
      {nodes.map((node) => {
        const slugs = [...path, node.slug];
        const href = productHref(...slugs);
        if (!node.children?.length) {
          return (
            <li key={node.slug}>
              <Link {...linkProps(href)} className={styles.subLink}>
                <NavThumb image={node.image} icon={node.icon} size="sm" />
                <span className={styles.subLinkText}>
                  <span>{node.title}</span>
                  {node.description ? (
                    <span
                      className={styles.subLinkDescription}
                      dangerouslySetInnerHTML={{
                        __html: node.description,
                      }}
                    />
                  ) : null}
                </span>
              </Link>
            </li>
          );
        }
        return (
          <li key={node.slug}>
            <details
              className={styles.nested}
              open={isActivePath(pathname, locale, href) || undefined}
            >
              <summary className={styles.subSummary}>
                <NavThumb image={node.image} icon={node.icon} size="sm" />
                <span>{node.title}</span>
                <Icon name="chevronDown" size={16} className={styles.caret} />
              </summary>
              {renderTree(node.children, slugs)}
            </details>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div
        className={styles.backdrop}
        data-open={open}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        id={id}
        ref={drawerRef}
        className={styles.drawer}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={labels.mainNav}
        inert={!open}
        onKeyDown={onKeyDown}
      >
        <div className={styles.head}>
          {header}
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            aria-label={labels.closeMenu}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <nav aria-label={labels.mainNav} className={styles.body}>
          <ul role="list" className={styles.list}>
            {items.map((item) => {
              if (item.kind === "link") {
                return (
                  <li key={item.id}>
                    <Link {...linkProps(item.href)} className={styles.topLink}>
                      {item.label}
                    </Link>
                  </li>
                );
              }
              const sectionActive =
                item.kind === "mega"
                  ? isActivePath(pathname, locale, item.href)
                  : item.items.some(
                      (l) =>
                        !l.href.includes("#") &&
                        isActivePath(pathname, locale, l.href),
                    );
              return (
                <li key={item.id}>
                  <details
                    className={styles.section}
                    open={sectionActive || undefined}
                  >
                    <summary className={styles.topLink}>
                      {item.label}
                      <Icon
                        name="chevronDown"
                        size={18}
                        className={styles.caret}
                      />
                    </summary>
                    <div className={styles.panel}>
                      {item.kind === "mega"
                        ? renderTree(item.tree)
                        : renderLinks(item.items)}
                      {item.kind === "mega" ? (
                        <Link
                          href={localizedPath(locale, routes.products)}
                          className={styles.overview}
                        >
                          {labels.allProducts}
                          <Icon name="arrow" size={16} />
                        </Link>
                      ) : item.overview ? (
                        <Link
                          href={localizedPath(locale, item.overview.href)}
                          className={styles.overview}
                        >
                          {item.overview.label}
                          <Icon name="arrow" size={16} />
                        </Link>
                      ) : null}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.foot}>{footer}</div>
      </div>
    </>
  );
}
