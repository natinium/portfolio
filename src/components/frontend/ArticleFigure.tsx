"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { FigureVM } from "@/lib/types";

interface ArticleFigureProps {
  image?: FigureVM["image"];
  alt?: string | null;
  caption?: string | null;
}

export function ArticleFigure({ image, alt, caption }: ArticleFigureProps) {
  const [zoomed, setZoomed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const resolvedAlt = alt || caption || "Figure";

  useEffect(() => {
    setMounted(true);
  }, []);

  // The zoom lightbox is fixed-position; portal it to <body> so transforms on
  // the page reveal wrapper can never re-anchor it.
  const lightbox =
    mounted && zoomed
      ? createPortal(
          <div
            className="no-print fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-8 animate-softFade"
            onClick={() => setZoomed(false)}
          >
            <img
              alt={resolvedAlt}
              className="h-auto w-full max-w-5xl rounded-[16px] border border-white/15 shadow-2xl"
              src={image?.url}
            />
            {caption && (
              <div className="mt-3 text-center font-mono text-xs text-neutral-300">
                {caption} (Click anywhere to close)
              </div>
            )}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <figure className="my-2">
        {image?.url ? (
          <button
            className="group block w-full cursor-zoom-in overflow-hidden rounded-[16px] border border-black/[0.1] bg-[#131312] text-left shadow-[0_12px_30px_-10px_rgba(0,0,0,0.16)]"
            onClick={() => setZoomed(true)}
            type="button"
          >
            <img
              alt={resolvedAlt}
              className="block h-auto w-full transition duration-300 group-hover:scale-[1.01]"
              src={image.url}
            />
          </button>
        ) : (
          <div className="aspect-[2/1] w-full animate-pulse rounded-[16px] bg-[#1B1B19]" />
        )}
        {caption && (
          <figcaption className="mt-2.5 text-center font-mono text-xs text-[#6E6E68]">
            {caption}
          </figcaption>
        )}
      </figure>

      {lightbox}
    </>
  );
}
