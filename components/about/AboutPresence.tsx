import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PresenceCountry } from "@/lib/data/about";
import { PresenceTerritory } from "./PresenceTerritory";
import styles from "./AboutPresence.module.css";

/** Desktop and tablet column caps; the row wraps beyond these. */
const MAX_COLUMNS = 4;
const MAX_TABLET_COLUMNS = 2;
const PRESENCE_ORDER: PresenceCountry["code"][] = ["EG", "KE", "AE", "SA"];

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
  if (countries.length === 0) return null;

  const orderedCountries = [...countries].sort(
    (a, b) =>
      PRESENCE_ORDER.indexOf(a.code) - PRESENCE_ORDER.indexOf(b.code),
  );
  const stageStyle = {
    "--cols": Math.min(orderedCountries.length, MAX_COLUMNS),
    "--cols-tablet": Math.min(orderedCountries.length, MAX_TABLET_COLUMNS),
  } as CSSProperties;

  return (
    <section
      className="section section--alt"
      aria-labelledby="about-presence-title"
    >
      <div className="container">
        <SectionHeading
          id="about-presence-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.stage} style={stageStyle}>
          {orderedCountries.map((country, index) => (
            <PresenceTerritory
              key={country.id}
              country={country}
              activeBadge={activeBadge}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
