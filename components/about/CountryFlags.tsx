import type { SVGProps } from "react";

type FlagCode = "EG" | "SA" | "AE" | "KE";

export function CountryFlag({
  code,
  className,
  size = 48,
  ...props
}: {
  code: FlagCode;
  className?: string;
  size?: number;
} & SVGProps<SVGSVGElement>) {
  const width = size;
  const height = Math.round((size * 2) / 3);

  switch (code) {
    case "EG":
      return (
        <svg
          viewBox="0 0 60 40"
          width={width}
          height={height}
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Egypt: Red, White, Black horizontal */}
          <rect width="60" height="13.33" fill="#C8102E" />
          <rect y="13.33" width="60" height="13.34" fill="#FFFFFF" />
          <rect y="26.67" width="60" height="13.33" fill="#000000" />
          {/* Golden Eagle of Saladin in center */}
          <g transform="translate(30, 20) scale(0.18)">
            <path
              d="M-12,-8 C-10,-18 10,-18 12,-8 C20,-2 22,12 14,22 C8,26 -8,26 -14,22 C-22,12 -20,-2 -12,-8 Z"
              fill="#C69214"
            />
            <path
              d="M-6,2 L6,2 L4,16 L-4,16 Z"
              fill="#FFFFFF"
              stroke="#C69214"
              strokeWidth="1.5"
            />
            <circle cx="0" cy="-6" r="4" fill="#C69214" />
          </g>
        </svg>
      );

    case "SA":
      return (
        <svg
          viewBox="0 0 60 40"
          width={width}
          height={height}
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Saudi Arabia: Green with Shahada & Sword */}
          <rect width="60" height="40" fill="#006C35" />
          {/* Stylized Arabic script representation */}
          <g fill="#FFFFFF" transform="translate(30, 16) scale(0.8)">
            <path d="M-22,-4 C-18,-8 -12,-2 -8,-4 C-4,-8 4,-8 8,-4 C12,-2 18,-8 22,-4 L20,-1 C16,-3 12,-1 8,-2 C4,-4 -4,-4 -8,-2 C-12,-1 -16,-3 -20,-1 Z" />
            <circle cx="-14" cy="-7" r="1.2" />
            <circle cx="-4" cy="-7" r="1.2" />
            <circle cx="6" cy="-7" r="1.2" />
            <circle cx="16" cy="-7" r="1.2" />
          </g>
          {/* Sword */}
          <g fill="#FFFFFF" transform="translate(30, 27) scale(0.8)">
            <rect x="-20" y="-1" width="36" height="2" rx="1" />
            <path d="M-24,-4 L-20,-1 L-20,1 L-24,4 Z" />
            <circle cx="18" cy="0" r="2.5" />
          </g>
        </svg>
      );

    case "AE":
      return (
        <svg
          viewBox="0 0 60 40"
          width={width}
          height={height}
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* UAE: Horizontal Green, White, Black + Vertical Red on Hoist */}
          <rect x="15" width="45" height="13.33" fill="#00732F" />
          <rect x="15" y="13.33" width="45" height="13.34" fill="#FFFFFF" />
          <rect x="15" y="26.67" width="45" height="13.33" fill="#000000" />
          {/* Red hoist band */}
          <rect width="15" height="40" fill="#FF0000" />
        </svg>
      );

    case "KE":
      return (
        <svg
          viewBox="0 0 60 40"
          width={width}
          height={height}
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Kenya: Black, White fimbriation, Red, White fimbriation, Green */}
          <rect width="60" height="11" fill="#000000" />
          <rect y="11" width="60" height="2" fill="#FFFFFF" />
          <rect y="13" width="60" height="14" fill="#BB0000" />
          <rect y="27" width="60" height="2" fill="#FFFFFF" />
          <rect y="29" width="60" height="11" fill="#006600" />
          {/* Maasai Shield & Spears in center */}
          <g transform="translate(30, 20) scale(0.8)">
            {/* Spears */}
            <line x1="-12" y1="-14" x2="12" y2="14" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="12" y1="-14" x2="-12" y2="14" stroke="#FFFFFF" strokeWidth="1.5" />
            {/* Shield */}
            <ellipse cx="0" cy="0" rx="6" ry="12" fill="#BB0000" stroke="#000000" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="3" ry="12" fill="#000000" />
            <circle cx="0" cy="0" r="2" fill="#FFFFFF" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}
