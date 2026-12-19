"use client";

import { useState } from "react";
import { ColorSwatches } from "@/components/ui/ColorSwatches";
import { colors, type ColorId } from "@/lib/product";

export function ColorPicker({ name }: { name: string }) {
  const [selectedId, setSelectedId] = useState<ColorId>(colors[0].id);

  return (
    <ColorSwatches
      name={name}
      selectedId={selectedId}
      onSelect={setSelectedId}
      offsetClassName="ring-offset-stone-100"
    />
  );
}
