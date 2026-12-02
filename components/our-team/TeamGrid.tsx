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

  // Which departments actually have members (used only to decide which tabs to show)
  const availableDepartments = useMemo(() => {
    const present = new Set<DepartmentId>();
    for (const { department } of withDepartment) {
      if (department) present.add(department);
    }
    return present;
  }, [withDepartment]);

  const filtered = useMemo(
    () =>
      active === "all"
        ? withDepartment
        : withDepartment.filter(({ department }) => department === active),
    [withDepartment, active],
  );

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: allLabel },
    ...DEPARTMENT_IDS.filter((id) => availableDepartments.has(id)).map(
      (id) => ({
        id,
        label: departmentLabels[id],
      }),
    ),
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
            {tab.label}
          </button>
        ))}
      </div>

      <p className={styles.srOnly} aria-live="polite">
        {memberCountTemplate.replace("{count}", String(filtered.length))}
      </p>

      {filtered.length > 0 ? (
        <ul key={active} className={styles.grid} role="list">
          {filtered.map(({ member }, index) => (
            <TeamTile key={member.member_name} member={member} index={index} />
          ))}
        </ul>
      ) : (
        <p className={styles.message}>{noResults}</p>
      )}
    </div>
  );
}
