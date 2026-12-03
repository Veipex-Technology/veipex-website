import type { ReactNode } from "react";

type IconRule = { match: RegExp; shape: ReactNode };

const technologyIcons: IconRule[] = [
  {
    // Security: shield
    match: /secur|أمن/i,
    shape: (
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5" />
    ),
  },
  {
    // Communication: headset
    match: /communicat|اتصال|تواصل/i,
    shape: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2M19 19c0 1.5-2 2.5-5 2.5" />
        <rect x="3" y="13" width="4" height="6" rx="1.5" />
        <rect x="17" y="13" width="4" height="6" rx="1.5" />
      </>
    ),
  },
  {
    // AI agents: robot
    match: /automation|agent|\bai\b|أتمتة|الذكاء/i,
    shape: (
      <>
        <rect x="4" y="8" width="16" height="12" rx="3" />
        <path d="M12 8V4M2 13v3M22 13v3M9 17h6M9 13h.01M15 13h.01" />
        <circle cx="12" cy="3.5" r="1" />
      </>
    ),
  },
  {
    // Business applications: chart (also the default)
    match: /business|productivity|أعمال|إنتاجية/i,
    shape: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 16v-4M12 16V8M16 16v-6" />
      </>
    ),
  },
];

// Order matters: the first match wins
const serviceIcons: IconRule[] = [
  {
    // Migration and deployment: two-way arrows
    match: /migrat|deploy|ترحيل|نقل|النشر/i,
    shape: <path d="M4 8h15l-4-4M20 16H5l4 4" />,
  },
  {
    // Mobile apps: phone
    match: /mobile|الجوال|المحمول|الهاتف/i,
    shape: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2.5" />
        <path d="M11 18h2" />
      </>
    ),
  },
  {
    // Websites: globe
    match: /web|موقع|المواقع/i,
    shape: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
      </>
    ),
  },
  {
    // Support and maintenance: wrench
    match: /maintenance|technical.support|صيانة|الدعم الفني/i,
    shape: (
      <path d="M14.5 6.5a4 4 0 0 0 5 5L11 20a2.8 2.8 0 0 1-4-4l8.5-8.500M19.500 11.500a4.500 4.500 0 0 0 .5-6l-3 3-2.500-.5-.5-2.500 3-3a4.500 4.500 0 0 0-6 5.500" />
    ),
  },
  {
    // Consulting: light bulb
    match: /consult|استشار/i,
    shape: (
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 11c.5.5.5 1 .5 1.500h6c0-.5 0-1 .5-1.500A6 6 0 0 0 12 3z" />
    ),
  },
  {
    // Training: graduation cap
    match: /train|enablement|تدريب|التمكين/i,
    shape: <path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6" />,
  },
  {
    // Vendors and partners: people
    match: /vendor|partner|مورد|الشركاء/i,
    shape: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M3 20a6 6 0 0 1 12 0M16 5a3.5 3.5 0 0 1 0 6.500M17.500 14.500A6 6 0 0 1 21 20" />
      </>
    ),
  },
  {
    // Design and architecture: layers
    match: /design|architect|تصميم|هندسة/i,
    shape: <path d="M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5" />,
  },
  {
    // Implementation and integration: connected blocks
    match: /implement|integrat|تنفيذ|التكامل/i,
    shape: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" />
        <path d="M11 7h6v6M7 11v6h6" />
      </>
    ),
  },
  {
    // Cloud services: cloud (also the default)
    match: /cloud|سحاب/i,
    shape: (
      <path d="M7 19a5 5 0 0 1-.5-10A6 6 0 0 1 18 10.500a4.300 4.300 0 0 1-.5 8.500z" />
    ),
  },
];

function MenuIcon({ rules, text }: { rules: IconRule[]; text: string }) {
  const icon =
    rules.find((rule) => rule.match.test(text)) ?? rules[rules.length - 1];

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon.shape}
    </svg>
  );
}

export function TechIcon({ label }: { label: string }) {
  return <MenuIcon rules={technologyIcons} text={label} />;
}

export function ServiceIcon({ label }: { label: string }) {
  return <MenuIcon rules={serviceIcons} text={label} />;
}
