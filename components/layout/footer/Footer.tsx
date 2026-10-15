import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { SiteSettings } from "@/lib/content/types";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { productHref, routes, type NavItem } from "@/lib/navigation";
import { Logo } from "../Logo";
import { NewsletterForm } from "./NewsletterForm";
import styles from "./Footer.module.css";

type FooterProps = {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettings;
  items: NavItem[];
};

const PLATFORM_NAMES: Record<
  SiteSettings["socials"][number]["platform"],
  string
> = {
  linkedin: "LinkedIn",
  x: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
};

type Column = {
  id: string;
  title: string;
  links: { label: string; href: string }[];
};

/** Link columns mirror the header navigation, plus a "Company" column for top-level pages. */
function buildColumns(items: NavItem[], dict: Dictionary): Column[] {
  const columns: Column[] = [];
  const company: Column = {
    id: "company",
    title: dict.footer.company,
    links: [],
  };

  for (const item of items) {
    if (item.kind === "mega" && item.id === "products") continue;

    if (item.kind === "link")
      company.links.push({ label: item.label, href: item.href });
    else if (item.kind === "mega")
      columns.push({
        id: item.id,
        title: item.label,
        links: item.tree.map((node) => ({
          label: node.title,
          href: productHref(node.slug),
        })),
      });
    else
      columns.push({
        id: item.id,
        title: item.label,
        links: item.items.map((link) => ({
          label: link.title,
          href: link.href,
        })),
      });
  }
  company.links.push({ label: dict.resources.contactUs, href: routes.contact });
  return [...columns, company];
}

export function Footer({ locale, dict, settings, items }: FooterProps) {
  const year = new Date().getFullYear();
  // CMS-supplied URLs: allow only http(s) or "#" placeholders
  const socials = settings.socials.filter((s) =>
    /^(https?:\/\/|#$)/i.test(s.url),
  );
  const columns = buildColumns(items, dict);

  return (
    <footer className={styles.footer}>
      <div className="container">
        <section
          className={styles.newsletter}
          aria-labelledby="newsletter-title"
        >
          <div className={styles.newsletterCopy}>
            <h2 id="newsletter-title" className={styles.newsletterTitle}>
              {dict.newsletter.title}
            </h2>
            <p>{dict.newsletter.description}</p>
          </div>
          <NewsletterForm
            labels={{
              emailLabel: dict.newsletter.emailLabel,
              placeholder: dict.newsletter.placeholder,
              subscribe: dict.newsletter.subscribe,
              subscribing: dict.newsletter.subscribing,
              success: dict.newsletter.success,
              invalid: dict.newsletter.invalid,
              error: dict.newsletter.error,
            }}
          />
        </section>
      </div>

      <div className={styles.body}>
        <div className="container">
          <div className={styles.grid}>
            <div className={styles.brand}>
              <Logo
                href={localizedPath(locale)}
                label={dict.a11y.home}
                inverted
              />
              <p className={styles.tagline}>{dict.meta.tagline}</p>
              <p className={styles.about}>{dict.footer.about}</p>

              <address className={styles.contact}>
                {settings.email ? (
                  <a href={`mailto:${settings.email}`}>
                    <Icon name="mail" size={18} />
                    <span dir="ltr">{settings.email}</span>
                  </a>
                ) : null}
                {settings.phone ? (
                  <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>
                    <Icon name="phone" size={18} />
                    <span dir="ltr">{settings.phone}</span>
                  </a>
                ) : null}
                {settings.address ? (
                  <span>
                    <Icon name="pin" size={18} />
                    <span>{settings.address}</span>
                  </span>
                ) : null}
              </address>

              {socials.length > 0 ? (
                <div className={styles.socialBlock}>
                  <p className={styles.socialTitle}>{dict.footer.followUs}</p>
                  <ul role="list" className={styles.socials}>
                    {socials.map((social) => {
                      const external = social.url !== "#";
                      return (
                        <li key={social.platform}>
                          <a
                            href={social.url}
                            aria-label={dict.a11y.social.replace(
                              "{platform}",
                              PLATFORM_NAMES[social.platform],
                            )}
                            {...(external
                              ? { target: "_blank", rel: "noopener noreferrer" }
                              : {})}
                          >
                            <Icon name={social.platform} size={18} />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>

            <nav aria-label={dict.a11y.footerNav} className={styles.columns}>
              {columns.map((column) => (
                <div key={column.id}>
                  <h2 className={styles.heading} id={`footer-${column.id}`}>
                    {column.title}
                  </h2>
                  <ul
                    role="list"
                    aria-labelledby={`footer-${column.id}`}
                    className={styles.list}
                  >
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link href={localizedPath(locale, link.href)}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className={styles.bottom}>
            <p>
              © {year} {dict.meta.siteName}. {dict.footer.rights}
            </p>
            <nav aria-label={dict.a11y.legalNav}>
              <ul role="list" className={styles.legal}>
                <li>
                  <Link href={localizedPath(locale, routes.privacy)}>
                    {dict.footer.privacy}
                  </Link>
                </li>
                <li>
                  <Link href={localizedPath(locale, routes.terms)}>
                    {dict.footer.terms}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
