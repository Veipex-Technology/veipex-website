import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PresenceCountry } from "@/lib/data/about";
import { CountryFlag } from "./CountryFlags";
import styles from "./AboutPresence.module.css";

export type AboutPresenceProps = {
  eyebrow: string;
  title: string;
  description: string;
  activeBadge: string;
  countries: PresenceCountry[];
};

export function AboutPresence({
  eyebrow,
  title,
  description,
  activeBadge,
  countries,
}: AboutPresenceProps) {
  return (
    <section className="section section--alt" aria-labelledby="about-presence-title">
      <div className="container">
        <SectionHeading
          id="about-presence-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.grid}>
          {countries.map((country, idx) => (
            <Reveal key={country.id} delay={idx * 80} className={styles.countryCard}>
              <div className={styles.cardTop}>
                <div className={styles.flagWrap}>
                  <CountryFlag code={country.code} size={54} className={styles.flagSvg} />
                </div>
                <span className={styles.badge}>
                  <span className={styles.badgePulse} />
                  {activeBadge}
                </span>
              </div>

              <div className={styles.cardBody}>
                <h3 className={styles.countryName}>{country.countryName}</h3>
                {country.capitalCity ? (
                  <span className={styles.capitalCity}>{country.capitalCity}</span>
                ) : null}
                {country.role ? <p className={styles.role}>{country.role}</p> : null}

                <div className={styles.contactDetails}>
                  {country.address ? (
                    <div className={styles.contactRow}>
                      <Icon name="pin" size={16} className={styles.contactIcon} />
                      <span>{country.address}</span>
                    </div>
                  ) : null}
                  {country.phone ? (
                    <div className={styles.contactRow}>
                      <Icon name="phone" size={16} className={styles.contactIcon} />
                      <span dir="ltr">{country.phone}</span>
                    </div>
                  ) : null}
                  {country.email ? (
                    <div className={styles.contactRow}>
                      <Icon name="mail" size={16} className={styles.contactIcon} />
                      <span dir="ltr">{country.email}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
