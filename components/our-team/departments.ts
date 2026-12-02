export const DEPARTMENT_IDS = [
  "technical",
  "marketing",
  "pre-sales",
  "sales",
  "management",
  "managerial",
] as const;

export type DepartmentId = (typeof DEPARTMENT_IDS)[number];

// Keys are normalized: lowercase, spaces/underscores/hyphens collapsed to "-"
const ALIASES: Record<string, DepartmentId> = {
  technical: "technical",
  tech: "technical",
  technology: "technical",
  engineering: "technical",
  development: "technical",
  تقني: "technical",
  تقنية: "technical",
  "القسم-التقني": "technical",
  "الفريق-التقني": "technical",

  marketing: "marketing",
  التسويق: "marketing",
  تسويق: "marketing",

  "pre-sales": "pre-sales",
  presales: "pre-sales",
  "ما-قبل-البيع": "pre-sales",
  "ما-قبل-المبيعات": "pre-sales",

  sales: "sales",
  المبيعات: "sales",
  مبيعات: "sales",

  managerial: "managerial",
  إداري: "managerial",
  الإداري: "managerial",
  إدارية: "managerial",
  الإدارية: "managerial",
};

export function normalizeDepartment(
  value?: string | null,
): DepartmentId | null {
  if (!value) return null;
  const cleaned = value.split(" - ")[0]; // "Sales - VPX" -> "Sales"
  const key = cleaned
    .trim()
    .toLocaleLowerCase()
    .replace(/[\s_-]+/g, "-");
  return ALIASES[key] ?? null;
}
