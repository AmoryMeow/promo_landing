"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import chalk from "@/assets/colors/chalk.png";
import graphite from "@/assets/colors/graphite.png";
import sage from "@/assets/colors/sage.png";
import steel from "@/assets/colors/steel.png";
import terracotta from "@/assets/colors/terracotta.png";
import { ColorSwatches } from "@/components/ui/ColorSwatches";
import { colors, type ColorId } from "@/lib/product";

const images: Record<ColorId, StaticImageData> = { graphite, chalk, sage, terracotta, steel };

export function ColorGallery() {
  const [selectedId, setSelectedId] = useState<ColorId>("graphite");
  return (
    <div className="mt-12">
      <div className="relative mx-auto aspect-[806/1182] w-full max-w-sm">
        {colors.map((color) => {
          const isSelected = color.id === selectedId;
          return (
            <Image
              key={color.id}
              src={images[color.id]}
              alt={isSelected ? `Lumen table lamp in ${color.name}` : ""}
              fill
              sizes="(min-width: 640px) 384px, 90vw"
              className={`object-contain transition-opacity duration-500 ${isSelected ? "opacity-100" : "opacity-0"}`}
            />
          );
        })}
      </div>

      <fieldset className="mt-10 flex flex-col items-center">
        <legend className="sr-only">Color</legend>
        <ColorSwatches
          name="color"
          selectedId={selectedId}
          onSelect={setSelectedId}
          offsetClassName="ring-offset-neutral-100"
        />
      </fieldset>
    </div>
  );
}
