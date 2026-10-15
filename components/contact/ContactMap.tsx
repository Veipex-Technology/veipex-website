"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import styles from "./ContactMap.module.css";

// Replace these values with your exact office location.
const LOCATION = {
  latitude: 29.9819469,
  longitude: 31.3231999,
  label: "Veipex Technologies",
  address: "Ashgar Darna, 40 Zahraa El Maadi, Cairo, Egypt",
};

type ContactMapProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function ContactMap({ eyebrow, title, description }: ContactMapProps) {
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    let cancelled = false;

    const initializeMap = async () => {
      const L = await import("leaflet");
      if (cancelled || !mapElementRef.current || mapRef.current) return;

      const map = L.map(mapElementRef.current).setView(
        [LOCATION.latitude, LOCATION.longitude],
        14,
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      L.circleMarker([LOCATION.latitude, LOCATION.longitude], {
        radius: 10,
        color: "var(--color-primary)",
        fillColor: "var(--color-accent)",
        fillOpacity: 0.9,
        weight: 3,
      })
        .addTo(map)
        .bindPopup(`<strong>${LOCATION.label}</strong><br>${LOCATION.address}`)
        .openPopup();

      mapRef.current = map;
    };

    void initializeMap();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby="contact-map-title">
      <div className="container">
        {/* <div className={styles.heading}>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="contact-map-title">{title}</h2>
          <p>{description}</p>
        </div> */}
        <div
          className={styles.map}
          ref={mapElementRef}
          aria-label={`${LOCATION.label} location map`}
        />
        <address className={styles.address}>{LOCATION.address}</address>
      </div>
    </section>
  );
}
