"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./Button.module.css";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "dark"
  | "light"
  | "ghost"
  | "link";
export type ButtonSize = "sm" | "md" | "lg";

type LinkProps = ComponentProps<typeof Link>;

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconStart?: IconName;
  iconEnd?: IconName;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  /** @deprecated Use `iconEnd`, or `iconStart` with `iconPosition="leading"`. */
  icon?: IconName;
  /** @deprecated Use `iconStart` instead. */
  iconPosition?: "leading" | "trailing";
};

type LinkButtonProps = SharedProps &
  Omit<LinkProps, keyof SharedProps | "href"> & {
    href: LinkProps["href"];
  };

type NativeButtonProps = SharedProps &
  Omit<ComponentProps<"button">, keyof SharedProps> & {
    href?: undefined;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

/** Only the signature variants get the magnetic cursor effect. */
const MAGNETIC_VARIANTS: ReadonlySet<ButtonVariant> = new Set([
  "primary",
  "dark",
]);

function resolveIcons({
  iconStart,
  iconEnd,
  icon,
  iconPosition,
}: Pick<SharedProps, "iconStart" | "iconEnd" | "icon" | "iconPosition">) {
  if (iconPosition === "leading") {
    return { start: iconStart ?? icon, end: iconEnd };
  }
  return { start: iconStart, end: iconEnd ?? icon };
}

function buttonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  fullWidth: boolean,
  className?: string,
) {
  return [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

function ButtonContent({
  start,
  end,
  loading,
  children,
}: {
  start?: IconName;
  end?: IconName;
  loading: boolean;
  children: ReactNode;
}) {
  // The spinner takes an icon's slot so the label never moves.
  const spinnerSlot = loading ? (end || !start ? "end" : "start") : null;
  const spinner = <span className={styles.spinner} aria-hidden="true" />;

  return (
    <>
      <span className={styles.fx} aria-hidden="true">
        <span className={styles.sheen} />
      </span>
      <span className={styles.content}>
        {spinnerSlot === "start"
          ? spinner
          : start && (
              <Icon name={start} size={18} className={styles.iconStart} />
            )}
        <span className={styles.label}>{children}</span>
        {spinnerSlot === "end"
          ? spinner
          : end && <Icon name={end} size={18} className={styles.iconEnd} />}
      </span>
    </>
  );
}

/** Pulls the element up to `--btn-magnet-max` toward a mouse cursor. */
function useMagnetic<T extends HTMLElement>(
  enabled: boolean,
): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;

    const root = getComputedStyle(document.documentElement);
    const maxShift = parseFloat(root.getPropertyValue("--btn-magnet-max")) || 6;
    const range =
      parseFloat(root.getPropertyValue("--btn-magnet-range")) || 0.18;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let originX = 0;
    let originY = 0;
    let x = 0;
    let y = 0;

    const clamp = (value: number) =>
      Math.max(-maxShift, Math.min(maxShift, value));

    const flush = () => {
      frame = 0;
      el.style.setProperty("--btn-mx", `${x}px`);
      el.style.setProperty("--btn-my", `${y}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(flush);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      originX = rect.left + rect.width / 2 - x;
      originY = rect.top + rect.height / 2 - y;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !fine.matches || reduced.matches) {
        return;
      }
      x = clamp((event.clientX - originX) * range);
      y = clamp((event.clientY - originY) * range);
      schedule();
    };
    const onLeave = () => {
      x = 0;
      y = 0;
      schedule();
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
      el.style.removeProperty("--btn-mx");
      el.style.removeProperty("--btn-my");
    };
  }, [enabled]);

  return ref;
}

/** Next.js Link styled as a button, used for navigation CTAs. */
function LinkButton(props: LinkButtonProps) {
  const {
    href,
    onClick,
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    disabled = false,
    className,
    children,
    iconStart,
    iconEnd,
    icon,
    iconPosition,
    ...linkProps
  } = props;
  const inactive = loading || disabled;
  const ref = useMagnetic<HTMLAnchorElement>(
    MAGNETIC_VARIANTS.has(variant) && !inactive,
  );
  const { start, end } = resolveIcons({
    iconStart,
    iconEnd,
    icon,
    iconPosition,
  });

  return (
    <Link
      {...linkProps}
      ref={ref}
      href={href}
      className={buttonClassName(variant, size, fullWidth, className)}
      data-inactive={inactive ? "true" : undefined}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (inactive) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      <ButtonContent start={start} end={end} loading={loading}>
        {children}
      </ButtonContent>
    </Link>
  );
}

/** Native button, used for form submits and in-page actions. */
function NativeButton(props: NativeButtonProps) {
  const {
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    disabled = false,
    className,
    children,
    iconStart,
    iconEnd,
    icon,
    iconPosition,
    type = "button",
    onClick,
    ...rest
  } = props;
  const inactive = loading || disabled;
  const ref = useMagnetic<HTMLButtonElement>(
    MAGNETIC_VARIANTS.has(variant) && !inactive,
  );
  const { start, end } = resolveIcons({
    iconStart,
    iconEnd,
    icon,
    iconPosition,
  });

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={buttonClassName(variant, size, fullWidth, className)}
      disabled={disabled}
      data-inactive={inactive ? "true" : undefined}
      aria-busy={loading || undefined}
      onClick={(event) => {
        if (inactive) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      <ButtonContent start={start} end={end} loading={loading}>
        {children}
      </ButtonContent>
    </button>
  );
}

/** Renders a `<button>`, or a Next.js `<Link>` when `href` is passed. */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) return <LinkButton {...props} />;
  return <NativeButton {...props} />;
}

/** Alias kept so existing `ButtonLink` imports keep working. */
export const ButtonLink = Button;
