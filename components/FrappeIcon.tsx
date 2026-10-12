"use client";

import {
  ArrowRight,
  Circle,
  CircleHelp,
  Cloudy,
  Home,
  type LucideIcon,
} from "lucide-react";
import { DynamicIcon, dynamicIconImports } from "lucide-react/dynamic";

export type FrappeIconProps = {
  name?: string | null;
  size?: number;
  className?: string;
  strokeWidth?: number;
  "aria-label"?: string;
};

// Keep frequently used, known names synchronous; DynamicIcon remains the fallback for arbitrary CMS values.
const STATIC_ICONS: Record<string, LucideIcon> = {
  cloudy: Cloudy,
  home: Home,
  "arrow-right": ArrowRight,
  help: CircleHelp,
};

const isDevelopment = process.env.NODE_ENV === "development";

export function FrappeIcon({
  name,
  size = 20,
  className,
  strokeWidth,
  "aria-label": ariaLabel,
}: FrappeIconProps) {
  const normalizedName = name?.trim().toLowerCase() ?? "";
  const Icon = STATIC_ICONS[normalizedName];
  const isKnown =
    Object.prototype.hasOwnProperty.call(dynamicIconImports, normalizedName) ||
    Boolean(Icon);
  const accessibilityProps = {
    "aria-hidden": ariaLabel ? undefined : true,
    "aria-label": ariaLabel,
    role: ariaLabel ? "img" : undefined,
  };

  if (!normalizedName || !isKnown) {
    if (normalizedName && isDevelopment)
      console.warn(`[FrappeIcon] Unknown Lucide icon name: ${name}`);
    return (
      <Circle
        size={size}
        className={className}
        strokeWidth={strokeWidth}
        {...accessibilityProps}
      />
    );
  }

  if (Icon) {
    return (
      <Icon
        size={size}
        className={className}
        strokeWidth={strokeWidth}
        {...accessibilityProps}
      />
    );
  }

  return (
    <DynamicIcon
      name={normalizedName as keyof typeof dynamicIconImports}
      size={size}
      className={className}
      strokeWidth={strokeWidth}
      fallback={() => (
        <span
          aria-hidden="true"
          style={{ display: "inline-block", width: size, height: size }}
        />
      )}
      {...accessibilityProps}
    />
  );
}
