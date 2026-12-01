"use client";

import { useMemo, useState } from "react";
import type { ERPTeamMember } from "@/lib/data/our-team";
import {
  DEPARTMENT_IDS,
  normalizeDepartment,
  type DepartmentId,
} from "./departments";
import styles from "./OurTeam.module.css";
import { TeamTile } from "./TeamTile";

type Filter = "all" | DepartmentId;

type TeamGridProps = {
  members: ERPTeamMember[];
  filterLabel: string;
  allLabel: string;
  departmentLabels: Record<DepartmentId, string>;
  memberCountTemplate: string; // e.g. "{count} members"
  noResults: string;
};

export function TeamGrid({
  members,
  filterLabel,
  allLabel,
  departmentLabels,
  memberCountTemplate,
  noResults,
}: TeamGridProps) {
  const [active, setActive] = useState<Filter>("all");

  const withDepartment = useMemo(
    () =>
      members.map((member) => ({
        member,
        department: normalizeDepartment(member.department),
      })),
    [members],
  );

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      all: members.length,
      technical: 0,
      marketing: 0,
      "pre-sales": 0,
      sales: 0,
      management: 0,
    };
    for (const { department } of withDepartment) {
      if (department) result[department] += 1;
    }
    return result;
  }, [withDepartment, members.length]);

  const filtered = useMemo(
    () =>
      active === "all"
        ? withDepartment
        : withDepartment.filter(({ department }) => department === active),
    [withDepartment, active],
  );

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: allLabel },
    ...DEPARTMENT_IDS.filter((id) => counts[id] > 0).map((id) => ({
      id,
      label: departmentLabels[id],
    })),
  ];

  return (
    <div>
      <div className={styles.filters} role="group" aria-label={filterLabel}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.filter} ${
              active === tab.id ? styles.filterActive : ""
            }`}
            aria-pressed={active === tab.id}
            onClick={() => setActive(tab.id)}
          >
            <span>{tab.label}</span>
            <span className={styles.filterCount}>{counts[tab.id]}</span>
          </button>
        ))}
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {memberCountTemplate.replace("{count}", String(filtered.length))}
      </p>

      {filtered.length > 0 ? (
        <ul key={active} className={styles.grid} role="list">
          {filtered.map(({ member, department }, index) => (
            <TeamTile
              key={member.member_name}
              member={member}
              index={index}
              departmentLabel={
                department ? departmentLabels[department] : undefined
              }
            />
          ))}
        </ul>
      ) : (
        <p className={styles.message}>{noResults}</p>
      )}
    </div>
  );
}
