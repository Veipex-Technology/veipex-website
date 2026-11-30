"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";

type Service = {
  title: string;
  description: string;
  icon: IconName;
};

type ServicesGridRevealProps = {
  services: Service[];
  gridClassName: string;
  cardClassName: string;
  iconClassName: string;
  readyClassName: string;
  revealedClassName: string;
  animatingClassName: string;
};

export function ServicesGridReveal({
  services,
  gridClassName,
  cardClassName,
  iconClassName,
  readyClassName,
  revealedClassName,
  animatingClassName,
}: ServicesGridRevealProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    setIsReady(true);

    if (!("IntersectionObserver" in window)) {
      setIsRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsRevealed(true);
        setIsAnimating(true);
        observer.unobserve(grid);
        window.setTimeout(() => setIsAnimating(false), 700 + services.length * 90);
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(grid);
    return () => observer.disconnect();
  }, [services.length]);

  return (
    <div
      ref={gridRef}
      className={[
        gridClassName,
        isReady ? readyClassName : "",
        isRevealed ? revealedClassName : "",
        isAnimating ? animatingClassName : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {services.map((service, index) => (
        <article
          className={cardClassName}
          key={service.title}
          style={{
            "--i": index,
            "--mx": "50%",
            "--my": "50%",
          } as CSSProperties}
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty(
              "--mx",
              `${((event.clientX - rect.left) / rect.width) * 100}%`,
            );
            event.currentTarget.style.setProperty(
              "--my",
              `${((event.clientY - rect.top) / rect.height) * 100}%`,
            );
          }}
        >
          <span className={iconClassName} aria-hidden="true">
            <Icon name={service.icon} size={24} pathLength={1} />
          </span>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
        </article>
      ))}
    </div>
  );
}
