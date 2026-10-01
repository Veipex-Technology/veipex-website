"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "./Icon";
import styles from "./ImageGallery.module.css";

type ImageGalleryProps = {
  images: string[];
  alt: string;
  previousLabel: string;
  nextLabel: string;
};

export function ImageGallery({
  images,
  alt,
  previousLabel,
  nextLabel,
}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultipleImages = images.length > 1;
  const activeImage = images[activeIndex];

  if (!activeImage) {
    return <div className={styles.empty}>{alt}</div>;
  }

  const showPrevious = () =>
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % images.length);

  return (
    <div className={styles.gallery} aria-label={alt}>
      <div className={styles.stage}>
        <Image
          key={activeImage}
          src={activeImage}
          alt={alt}
          fill
          unoptimized
          priority={activeIndex === 0}
          sizes="(max-width: 860px) 100vw, 60vw"
          className={styles.image}
        />
        {hasMultipleImages ? (
          <>
            <button
              type="button"
              className={`${styles.control} ${styles.previous}`}
              onClick={showPrevious}
              aria-label={previousLabel}
            >
              <Icon name="chevron" size={22} />
            </button>
            <button
              type="button"
              className={`${styles.control} ${styles.next}`}
              onClick={showNext}
              aria-label={nextLabel}
            >
              <Icon name="chevron" size={22} />
            </button>
            <div className={styles.counter} aria-live="polite">
              {activeIndex + 1} / {images.length}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
