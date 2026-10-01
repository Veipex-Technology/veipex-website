import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TeamMember } from "@/lib/content/types";
import styles from "./HomeSectionGrid.module.css";

export type OurTeamProps = {
  eyebrow: string;
  title: string;
  description: string;
  team: TeamMember[];
};

export function OurTeam({ eyebrow, title, description, team }: OurTeamProps) {
  return (
    <section className="section" aria-labelledby="our-team-title">
      <div className="container">
        <SectionHeading
          id="our-team-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <ul role="list" className={styles.grid4}>
          {team.map((member, idx) => (
            <Card
              key={member.name}
              title={member.name}
              description={member.bio}
              meta={member.role}
              icon={member.icon || "user"}
              image={member.image}
              imageAspect="portrait"
              delay={idx * 80}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
