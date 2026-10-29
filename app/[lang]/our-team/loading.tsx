import styles from "@/components/our-team/OurTeam.module.css";

export default function Loading() {
  return (
    <section className={styles.gridSection} aria-busy="true">
      <div className={styles.toolbar}>
        <div className={styles.search} />
      </div>
      <ul className={styles.skeletonGrid} role="list">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className={styles.skeletonTile} />
        ))}
      </ul>
    </section>
  );
}
