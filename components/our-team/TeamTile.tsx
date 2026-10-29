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
  const frameRef = useRef<number | null>(null);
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
      { threshold: 0.12 },
    );
    observer.observe(tile);
    return () => observer.disconnect();
  }, []);

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = (x / rect.width - 0.5) * 8;
      const rotateX = (y / rect.height - 0.5) * -8;
      event.currentTarget.style.setProperty("--rx", `${rotateX}deg`);
      event.currentTarget.style.setProperty("--ry", `${rotateY}deg`);
      event.currentTarget.style.setProperty(
        "--spot-x",
        `${(x / rect.width) * 100}%`,
      );
      event.currentTarget.style.setProperty(
        "--spot-y",
        `${(y / rect.height) * 100}%`,
      );
    });
  }

  function resetPointer() {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    const tile = tileRef.current;
    tile?.style.setProperty("--rx", "0deg");
    tile?.style.setProperty("--ry", "0deg");
  }

  const image = member.member_image;
  const showImage = Boolean(image) && !imageFailed;

  return (
    <li
      style={
        { "--delay": `${Math.min(index * 70, 700)}ms` } as React.CSSProperties
      }
    >
      <article
        ref={tileRef}
        className={`${styles.tile} ${visible ? styles.tileVisible : ""}`}
        tabIndex={0}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        aria-label={member.member_name}
      >
        <span className={styles.frame} aria-hidden="true" />
        <div className={styles.media}>
          {showImage ? (
            <img
              className={styles.photo}
              src={image}
              alt={member.member_name}
              width={800}
              height={1000}
              loading={index < 4 ? "eager" : "lazy"}
              fetchPriority={index < 4 ? "high" : "auto"}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div
              className={styles.placeholder}
              aria-label={member.member_name}
              role="img"
            >
              <span className={styles.initials}>
                {initials(member.member_name)}
              </span>
            </div>
          )}
          <div className={styles.nameplate}>
            <p className={styles.name}>{member.member_name}</p>
            {member.role_of_member?.trim() ? (
              <p className={styles.role}>{member.role_of_member}</p>
            ) : null}
          </div>
        </div>
      </article>
    </li>
  );
}
