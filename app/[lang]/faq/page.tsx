import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/Button";
import { getAllFaqs } from "@/lib/data/faqs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type FaqPageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: FaqPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.faqPage.title, description: dict.faqPage.description };
}

export default async function FaqPage({ params }: FaqPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, faqs] = await Promise.all([
    getDictionary(lang),
    getAllFaqs(lang),
  ]);
  const copy = dict.faqPage;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          <ButtonLink
            href={localizedPath(lang, "/contact-us")}
            variant="primary"
            size="lg"
            icon="arrow"
          >
            {copy.askQuestion}
          </ButtonLink>
        </div>
      </header>

      <main className="section">
        <div className={`container ${styles.content}`}>
          <Accordion items={faqs} />
        </div>
      </main>
    </>
  );
}
