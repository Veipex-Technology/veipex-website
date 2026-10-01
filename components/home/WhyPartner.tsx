import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./WhyPartner.module.css";

export type WhyPartnerReason = {
  icon: IconName;
  title: string;
  description: string;
};

export type WhyPartnerProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  reasons: WhyPartnerReason[];
};

export function WhyPartner({
  locale,
  eyebrow,
  title,
  description,
  cta,
  reasons,
}: WhyPartnerProps) {
  return (
    <section className="section" aria-labelledby="why-partner-title">
      <div className="container">
        <SectionHeading
          id="why-partner-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.grid}>
          {reasons.map((reason, idx) => (
            <Reveal key={idx} delay={idx * 80} className={styles.reasonCard}>
              <div className={styles.iconCircle}>
                <Icon name={reason.icon} size={26} />
              </div>
              <h3 className={styles.reasonTitle}>{reason.title}</h3>
              <p className={styles.reasonDescription}>{reason.description}</p>
            </Reveal>
          ))}
        </div>

        <div className={styles.actionWrap}>
          <ButtonLink
            href={localizedPath(locale, "/partners")}
            variant="primary"
            size="lg"
            icon="arrow"
          >
            {cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
