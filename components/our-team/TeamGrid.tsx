"use client";

import { useEffect, useMemo, useState } from "react";
import type { ERPTeamMember } from "@/lib/data/our-team";
import styles from "./OurTeam.module.css";
import { TeamTile } from "./TeamTile";

type TeamGridProps = {
  members: ERPTeamMember[];
  searchLabel: string;
  searchPlaceholder: string;
  noResults: string;
};

export function TeamGrid({
  members,
  searchLabel,
  searchPlaceholder,
  noResults,
}: TeamGridProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return members;
    return members.filter((member) =>
      [member.member_name, member.role_of_member]
        .filter(Boolean)
        .some((value) => value!.toLocaleLowerCase().includes(normalized)),
    );
  }, [members, query]);

  return (
    <div>
      {/* <div className={styles.toolbar}>
        <label className={styles.searchLabel} htmlFor="team-search">
          {searchLabel}
        </label>
        <input
          id="team-search"
          className={styles.search}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
        />
      </div> */}
      {filtered.length > 0 ? (
        <ul className={styles.grid} role="list">
          {filtered.map((member, index) => (
            <TeamTile key={member.name} member={member} index={index} />
          ))}
        </ul>
      ) : (
        <p className={styles.message}>{noResults}</p>
      )}
    </div>
  );
}

export function CountUp({ count }: { count: number }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || count === 0) {
      setValue(count);
      return;
    }
    let current = 0;
    const step = Math.max(1, Math.ceil(count / 20));
    const timer = window.setInterval(() => {
      current = Math.min(count, current + step);
      setValue(current);
      if (current === count) window.clearInterval(timer);
    }, 35);
    return () => window.clearInterval(timer);
  }, [count]);
  return <>{value}</>;
}
