"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { TocItem } from "./toc";
import styles from "./TableOfContents.module.css";

type Props = { items: TocItem[]; title: string };

// Distance from the top of the window where a heading counts as "current"
const OFFSET = 120;

export function TableOfContents({ items, title }: Props) {
  const [open, setOpen] = useState(true);
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const onScroll = () => {
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const heading = document.getElementById(item.id);
        if (heading && heading.getBoundingClientRect().top <= OFFSET) {
          current = item.id;
        }
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  const goTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const heading = document.getElementById(id);
    if (!heading) return;
    event.preventDefault();
    heading.scrollIntoView({ behavior: "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className={styles.toc}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="blog-toc"
        onClick={() => setOpen((value) => !value)}
      >
        {title}
        <svg
          className={styles.chevron}
          width="16"
          height="10"
          viewBox="0 0 16 10"
          fill="none"
          aria-hidden="true"
        >
          <path d="M1 8l7-6 7 6" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <nav id="blog-toc" aria-label={title} hidden={!open}>
        <ol className={styles.list}>
          {items.map((item) => (
            <li
              key={item.id}
              className={item.level === 3 ? styles.sub : undefined}
            >
              <a
                href={`#${item.id}`}
                className={styles.link}
                aria-current={item.id === activeId ? "true" : undefined}
                onClick={(event) => goTo(event, item.id)}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
