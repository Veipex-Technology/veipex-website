import styles from "@/components/our-team/OurTeam.module.css";

export default function Loading() {
  return (
    <section className={styles.gridSection} aria-busy="true">
      <div className={styles.filters} aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className={styles.skeletonPill} />
        ))}
      </div>
      <ul className={styles.grid} role="list">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className={styles.skeletonTile} />
        ))}
      </ul>
    </section>
  );
}
