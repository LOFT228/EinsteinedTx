"use client";

interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * Pixel-art isometric cube logo (spawner-inspired).
 * Lime faces with iso shading + white "pixel" accents on the top face.
 */
export default function Logo({ size = 28, className = "" }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Top face (lightest) */}
      <polygon points="16,2 29,9.5 16,17 3,9.5" fill="#E4FF7A" />
      {/* Left face (bright lime) */}
      <polygon points="3,9.5 16,17 16,32 3,24.5" fill="#C6F03C" />
      {/* Right face (deep lime, shaded) */}
      <polygon points="29,9.5 16,17 16,32 29,24.5" fill="#9BC22E" />

      {/* White pixel accents on the top face */}
      <polygon points="16,5.4 19,7.2 16,9 13,7.2" fill="#0A0A0B" opacity="0.85" />
      <polygon points="12,8 15,9.8 12,11.6 9,9.8" fill="#FFFFFF" opacity="0.9" />
      <polygon points="20,8 23,9.8 20,11.6 17,9.8" fill="#FFFFFF" opacity="0.9" />
      <polygon points="16,10.4 19,12.2 16,14 13,12.2" fill="#FFFFFF" opacity="0.7" />

      {/* Edge highlight */}
      <polygon
        points="3,9.5 16,17 29,9.5"
        fill="none"
        stroke="#0A0A0B"
        strokeOpacity="0.18"
        strokeWidth="0.6"
      />
    </svg>
  );
}
