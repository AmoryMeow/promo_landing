import { colors, type ColorId } from "@/lib/product";

type ColorSwatchesProps = {
  name: string;
  selectedId: ColorId;
  onSelect: (id: ColorId) => void;
};

export function ColorSwatches({ name, selectedId, onSelect }: ColorSwatchesProps) {
  const selected = colors.find((color) => color.id === selectedId) ?? colors[0];

  return (
    <>
      <div className="flex flex-wrap gap-5">
        {colors.map((color) => (
          <label
            key={color.id}
            className="relative size-9 cursor-pointer rounded-full outline-offset-4 outline-neutral-900 has-checked:outline-2 has-focus-visible:ring-4 has-focus-visible:ring-accent"
          >
            <input
              type="radio"
              name={name}
              value={color.id}
              checked={color.id === selectedId}
              onChange={() => onSelect(color.id)}
              className="sr-only"
            />
            <span
              className="block size-full rounded-full border border-black/25"
              style={{ backgroundColor: color.hex }}
            />
            <span className="sr-only">{color.name}</span>
          </label>
        ))}
      </div>
      <p className="mt-4 text-neutral-600">{selected.name}</p>
    </>
  );
}
