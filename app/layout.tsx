import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veipex Technology | Technology in motion",
  description:
    "Digital products, secure systems, and technology partnerships for ambitious teams.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
