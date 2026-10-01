import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { RequestDemoForm } from "@/components/forms/RequestDemoForm";
import styles from "./page.module.css";

type RequestDemoPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: RequestDemoPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);

  return {
    title: dict.requestDemo.title,
    description: dict.requestDemo.description,
    alternates: {
      canonical: `/${lang}/request-demo`,
      languages: {
        en: "/en/request-demo",
        ar: "/ar/request-demo",
        "x-default": "/en/request-demo",
      },
    },
  };
}

export default async function RequestDemoPage({
  params,
}: RequestDemoPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const copy = dict.requestDemo;

  return (
    <section className={styles.page}>
      <div className={`container ${styles.layout}`}>
        <div className={styles.intro}>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className={styles.lead}>{copy.description}</p>
          <div className={styles.note}>
            <p>{copy.note}</p>
          </div>
        </div>
        <RequestDemoForm copy={copy} locale={lang} />
      </div>
    </section>
  );
}
