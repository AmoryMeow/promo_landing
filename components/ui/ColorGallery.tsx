"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import chalk from "@/assets/colors/chalk.png";
import graphite from "@/assets/colors/graphite.png";
import sage from "@/assets/colors/sage.png";
import steel from "@/assets/colors/steel.png";
import terracotta from "@/assets/colors/terracotta.png";
import { colors, type ColorId } from "@/lib/product";

const images: Record<ColorId, StaticImageData> = { graphite, chalk, sage, terracotta, steel };

export function ColorGallery() {
  const [selectedId, setSelectedId] = useState<ColorId>("graphite");
  const selected = colors.find((color) => color.id === selectedId) ?? colors[0];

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
        <div className="flex gap-5">
          {colors.map((color) => (
            <label
              key={color.id}
              className="relative size-9 cursor-pointer rounded-full ring-neutral-900 ring-offset-4 ring-offset-neutral-100 has-checked:ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-8 has-focus-visible:outline-copper"
            >
              <input
                type="radio"
                name="color"
                value={color.id}
                checked={color.id === selectedId}
                onChange={() => setSelectedId(color.id)}
                className="sr-only"
              />
              <span
                className="block size-full rounded-full border border-black/10"
                style={{ backgroundColor: color.hex }}
              />
              <span className="sr-only">{color.name}</span>
            </label>
          ))}
        </div>
        <p className="mt-4 text-neutral-600">{selected.name}</p>
      </fieldset>
    </div>
  );
}
