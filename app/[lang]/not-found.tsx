import { lang } from "next/root-params";
import { ButtonLink } from "@/components/ui/Button";
import { defaultLocale, isLocale, localizedPath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import styles from "./not-found.module.css";

export default async function NotFound() {
  const current = await lang();
  const locale = isLocale(current) ? current : defaultLocale;
  const dict = await getDictionary(locale);

  return (
    <section className={`section ${styles.wrap}`}>
      <div className="container">
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 className={styles.title}>{dict.notFound.title}</h1>
        <p className={styles.description}>{dict.notFound.description}</p>
        <ButtonLink href={localizedPath(locale)} size="lg" icon="arrow">
          {dict.cta.backHome}
        </ButtonLink>
      </div>
    </section>
  );
}
