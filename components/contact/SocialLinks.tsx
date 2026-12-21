import styles from "./SocialLinks.module.css";

type SocialLinksProps = { title: string };

const SOCIAL_LINKS = [
  {
    name: "LinkedIn",
    href: "https://eg.linkedin.com/company/veipextechnologyllc",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#1263AE" />
        <circle cx="6" cy="5.9" r="1.9" fill="#fff" />
        <rect x="4.5" y="9" width="3" height="10" fill="#fff" />
        <path
          fill="#fff"
          d="M9.9 9h2.9v1.4c.5-.9 1.7-1.6 3.2-1.6 3 0 3.9 1.9 3.9 4.6V19h-3v-4.9c0-1.3-.4-2.3-1.7-2.3-1.4 0-2.3 1-2.3 2.4V19h-3V9z"
        />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/veipextechnology",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#3B5998" />
        <path
          fill="#fff"
          d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.4 1.5-1.4h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.3H8v3h2.6V21h2.9z"
        />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/veipextechnologyllc",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <defs>
          <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#FEDA75" />
            <stop offset="0.35" stopColor="#FA7E1E" />
            <stop offset="0.6" stopColor="#D62976" />
            <stop offset="1" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
        <rect
          x="1.5"
          y="1.5"
          width="21"
          height="21"
          rx="6"
          fill="url(#ig-grad)"
        />
        <rect
          x="5.5"
          y="5.5"
          width="13"
          height="13"
          rx="4"
          fill="none"
          stroke="#fff"
          strokeWidth="1.6"
        />
        <circle
          cx="12"
          cy="12"
          r="3.1"
          fill="none"
          stroke="#fff"
          strokeWidth="1.6"
        />
        <circle cx="16.1" cy="7.9" r="1" fill="#fff" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com/VeipexTek",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#000" />
        <g transform="translate(5.05 5.05) scale(0.58)">
          <path
            fill="#fff"
            d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
          />
        </g>
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/channel/UCnpvMzVNZrk3KnqvghnM_5w",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#FF0000" />
        <path fill="#fff" d="M9.6 7.9v8.2l7-4.1-7-4.1z" />
      </svg>
    ),
  },
];

export function SocialLinks({ title }: SocialLinksProps) {
  return (
    <section className={styles.social} aria-labelledby="contact-social-title">
      <h2 id="contact-social-title">{title}</h2>
      <ul className={styles.list}>
        {SOCIAL_LINKS.map((item) => (
          <li key={item.name}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.name}
              className={styles.link}
            >
              {item.icon}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
