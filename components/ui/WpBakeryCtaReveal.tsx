"use client";

import { useEffect } from "react";

const targetSelector = ".vc_column-inner.vc_custom_1760436260971";
const visibleClass = "veipex-cta-reveal-visible";
const observedClass = "veipex-cta-reveal-observed";

export function WpBakeryCtaReveal() {
  useEffect(() => {
    const observed = new WeakSet<Element>();
    let intersectionObserver: IntersectionObserver | null = null;

    const observeTarget = (target: Element) => {
      if (observed.has(target)) return;
      observed.add(target);
      target.classList.add(observedClass);
      if (intersectionObserver) {
        intersectionObserver.observe(target);
      } else {
        target.classList.add(visibleClass);
      }
    };

    if ("IntersectionObserver" in window) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle(visibleClass, entry.isIntersecting);
          });
        },
        { threshold: 0.2 },
      );
    }

    const scan = (root: ParentNode) => {
      root.querySelectorAll(targetSelector).forEach(observeTarget);
    };

    scan(document);

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(targetSelector)) observeTarget(node);
          scan(node);
        });
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      intersectionObserver?.disconnect();
    };
  }, []);

  return null;
}
