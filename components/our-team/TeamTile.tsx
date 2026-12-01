"use client";

import { useEffect, useRef, useState } from "react";
import type { ERPTeamMember } from "@/lib/data/our-team";
import styles from "./OurTeam.module.css";

function initials(name: string) {
  return Array.from(name.trim().split(/\s+/).slice(0, 2))
    .map((word) => Array.from(word)[0] ?? "")
    .join("");
}

export function TeamTile({
  member,
  index,
}: {
  member: ERPTeamMember;
  index: number;
}) {
  const tileRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const tile = tileRef.current;
    if (!tile) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(tile);
    return () => observer.disconnect();
  }, []);

  const image = member.member_image;
  const showImage = Boolean(image) && !imageFailed;

  return (
    <li
      style={
        { "--delay": `${Math.min(index * 60, 600)}ms` } as React.CSSProperties
      }
    >
      <article
        ref={tileRef}
        className={`${styles.tile} ${visible ? styles.tileVisible : ""}`}
        aria-label={member.member_name}
      >
        <div className={styles.avatar}>
          {showImage ? (
            <img
              className={styles.photo}
              src={image}
              alt={member.member_name}
              width={400}
              height={400}
              loading={index < 4 ? "eager" : "lazy"}
              fetchPriority={index < 4 ? "high" : "auto"}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span
              className={styles.initials}
              role="img"
              aria-label={member.member_name}
            >
              {initials(member.member_name)}
            </span>
          )}
        </div>

        <p className={styles.name}>{member.member_name}</p>
        {member.role_of_member?.trim() ? (
          <p className={styles.role}>{member.role_of_member}</p>
        ) : null}
      </article>
    </li>
  );
}
