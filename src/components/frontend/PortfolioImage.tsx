import type { ImageVM } from "@/lib/types";

/**
 * Plain <img> for portfolio artwork. Artwork is either a canvas-generated
 * telemetry data URL or served through the Payload R2 file route — both are
 * dynamic, untyped sources that next/image's optimizer can't size ahead of
 * time, hence Biome's noImgElement is suppressed once here.
 */
export function PortfolioImage({
  image,
  fallbackAlt,
  className,
}: {
  image: ImageVM;
  fallbackAlt: string;
  className?: string;
}) {
  return <img alt={image.alt || fallbackAlt} className={className} src={image.url} />;
}
