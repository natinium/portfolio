"use client";

import { useState } from "react";
import type { FigureVM } from "@/lib/types";

interface ArticleFigureProps {
  image?: FigureVM["image"];
  alt?: string | null;
  caption?: string | null;
}

export function ArticleFigure({ image, alt, caption }: ArticleFigureProps) {
  const [zoomed, setZoomed] = useState(false);
  const resolvedAlt = alt || caption || "Figure";

  return (
    <>
      <figure className="my-2">
        <div
          className="group cursor-zoom-in overflow-hidden rounded-[16px] border border-black/[0.1] bg-[#131312] shadow-[0_12px_30px_-10px_rgba(0,0,0,0.16)]"
          onClick={() => setZoomed(true)}
        >
          {image?.url ? (
            <img
              alt={resolvedAlt}
              className="block h-auto w-full transition duration-300 group-hover:scale-[1.01]"
              src={image.url}
            />
          ) : (
            <div className="aspect-[2/1] w-full animate-pulse bg-[#1B1B19]" />
          )}
        </div>
        {caption && (
          <figcaption className="mt-2.5 text-center font-mono text-xs text-[#6E6E68]">
            {caption}
          </figcaption>
        )}
      </figure>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-8 animate-enter"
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
        </div>
      )}
    </>
  );
}
