"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { NavItem } from "@/lib/navigation";
import { Logo } from "../Logo";
import { DesktopNav, type MegaMenuLabels } from "./DesktopNav";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNav } from "./MobileNav";
import styles from "./Header.module.css";

export type HeaderProps = {
  locale: Locale;
  items: NavItem[];
  cta: { label: string; href: string };
  labels: {
    home: string;
    mainNav: string;
    openMenu: string;
    closeMenu: string;
    switchLanguage: string;
  };
  menuLabels: MegaMenuLabels;
};

export function Header({
  locale,
  items,
  cta,
  labels,
  menuLabels,
}: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setDrawerOpen(false), [pathname]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  };

  const ctaHref = localizedPath(locale, cta.href);

  return (
    <>
      <header className={styles.header} data-scrolled={scrolled}>
        <div className={`container ${styles.inner}`}>
          <Logo href={localizedPath(locale)} label={labels.home} />

          <div className={styles.desktopOnly}>
            <DesktopNav
              locale={locale}
              items={items}
              label={labels.mainNav}
              menuLabels={menuLabels}
            />
          </div>

          <div className={styles.actions}>
            <LanguageSwitcher
              locale={locale}
              label={labels.switchLanguage}
              className={styles.switcher}
            />
            <ButtonLink href={ctaHref} className={styles.cta}>
              {cta.label}
            </ButtonLink>
            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              aria-label={labels.openMenu}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav"
              onClick={() => setDrawerOpen(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      {/* Kept outside <header>: its backdrop-filter would otherwise trap these fixed elements */}
      <MobileNav
        id="mobile-nav"
        open={drawerOpen}
        onClose={closeDrawer}
        locale={locale}
        items={items}
        labels={{
          mainNav: labels.mainNav,
          closeMenu: labels.closeMenu,
          allProducts: menuLabels.allProducts,
        }}
        header={<Logo href={localizedPath(locale)} label={labels.home} />}
        footer={
          <>
            <LanguageSwitcher locale={locale} label={labels.switchLanguage} />
            <ButtonLink href={ctaHref} size="lg" icon="arrow">
              {cta.label}
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
