import { colors, type ColorId } from "@/lib/product";

type ColorSwatchesProps = {
  name: string;
  selectedId: ColorId;
  onSelect: (id: ColorId) => void;
  offsetClassName: string;
};

export function ColorSwatches({ name, selectedId, onSelect, offsetClassName }: ColorSwatchesProps) {
  const selected = colors.find((color) => color.id === selectedId) ?? colors[0];

  return (
    <>
      <div className="flex flex-wrap gap-5">
        {colors.map((color) => (
          <label
            key={color.id}
            className={`relative size-9 cursor-pointer rounded-full ring-neutral-900 ring-offset-4 ${offsetClassName} has-checked:ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-8 has-focus-visible:outline-copper`}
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
