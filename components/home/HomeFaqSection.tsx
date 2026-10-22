import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { HomeFaq } from "@/lib/content/types";
import styles from "./HomeFaqSection.module.css";

export type HomeFaqSectionProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  viewAllLabel: string;
  faqs: HomeFaq[];
};

export function HomeFaqSection({
  locale,
  eyebrow,
  title,
  description,
  viewAllLabel,
  faqs,
}: HomeFaqSectionProps) {
  return (
    <section className="section " aria-labelledby="home-faq-title">
      <div className="container">
        <SectionHeading
          id="home-faq-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.accordionWrap}>
          <Accordion items={faqs} defaultOpenId={faqs[0]?.id} />
        </div>

        <div className={styles.bottomAction}>
          <ButtonLink
            href={localizedPath(locale, "/faq")}
            variant="secondary"
            icon="arrow"
          >
            {viewAllLabel}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
