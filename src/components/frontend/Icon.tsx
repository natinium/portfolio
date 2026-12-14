interface IconProps {
  name: string;
  weight?: "regular" | "bold" | "fill";
  className?: string;
}

/**
 * Phosphor icon rendered through the webfont (zero SVG, zero runtime JS).
 * The @phosphor-icons/web CSS is imported once in the frontend layout.
 */
export function Icon({ name, weight = "regular", className = "" }: IconProps) {
  const prefix = weight === "bold" ? "ph-bold" : weight === "fill" ? "ph-fill" : "ph";
  return <i aria-hidden="true" className={`${prefix} ph-${name} ${className}`} />;
}
