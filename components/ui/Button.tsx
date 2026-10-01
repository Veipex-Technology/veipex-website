import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./Button.module.css";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "text"
  | "ghost"
  | "light";
export type ButtonSize = "sm" | "md" | "lg";

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon shown next to the label. Defaults to the trailing (end) side. */
  icon?: IconName;
  iconPosition?: "leading" | "trailing";
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
};

function buttonClassName({
  variant = "primary",
  size = "md",
  fullWidth,
  className,
}: Pick<SharedProps, "variant" | "size" | "fullWidth" | "className">) {
  return [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

function ButtonContent({
  icon,
  iconPosition = "trailing",
  loading,
  children,
}: {
  icon?: IconName;
  iconPosition?: "leading" | "trailing";
  loading?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      {loading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : icon ? (
        <Icon
          name={icon}
          size={18}
          className={`${styles.icon} ${iconPosition === "leading" ? styles.leading : styles.trailing}`}
        />
      ) : null}
      <span>{children}</span>
    </>
  );
}

type ButtonProps = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    loading?: boolean;
  };

/** Native button — for form submits and in-page actions. */
export function Button({
  variant,
  size,
  icon,
  iconPosition,
  fullWidth,
  className,
  children,
  loading = false,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      <ButtonContent icon={icon} iconPosition={iconPosition} loading={loading}>
        {children}
      </ButtonContent>
    </button>
  );
}

type ButtonLinkProps = SharedProps &
  Omit<ComponentProps<typeof Link>, "className">;

/** Next.js Link styled as a button — for navigation CTAs. */
export function ButtonLink({
  variant,
  size,
  icon,
  iconPosition,
  fullWidth,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonClassName({ variant, size, fullWidth, className })}
      {...rest}
    >
      <ButtonContent icon={icon} iconPosition={iconPosition}>
        {children}
      </ButtonContent>
    </Link>
  );
}
