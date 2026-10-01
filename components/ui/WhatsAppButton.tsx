import { Icon } from "./Icon";
import styles from "./WhatsAppButton.module.css";

type WhatsAppButtonProps = {
  /** Digits only, with country code, e.g. "971501234567". */
  phone: string;
  message?: string;
  label: string;
};

/** Fixed floating link to a WhatsApp chat (no live-chat widget is used on this site). */
export function WhatsAppButton({ phone, message, label }: WhatsAppButtonProps) {
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return null;

  const url = `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.button}
      aria-label={label}
    >
      <Icon name="whatsapp" size={28} />
    </a>
  );
}
