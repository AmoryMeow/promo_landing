type Color = {
  id: string;
  name: string;
  hex: `#${string}`;
};

export const colors = [
  { id: "graphite", name: "Graphite", hex: "#2B2D30" },
  { id: "chalk", name: "Chalk", hex: "#E9E6E0" },
  { id: "sage", name: "Sage", hex: "#9AA79A" },
  { id: "terracotta", name: "Terracotta", hex: "#C0674A" },
] as const satisfies readonly Color[];

export type ColorId = (typeof colors)[number]["id"];

type Model = {
  id: string;
  name: string;
  tagline: string;
  priceCents: number;
};

export const models = [
  {
    id: "mini",
    name: "Kessel Mini",
    tagline: "Everything you need. Nothing you don't.",
    priceCents: 34900,
  },
  {
    id: "one",
    name: "Kessel One",
    tagline: "The copper heart, perfected.",
    priceCents: 54900,
  },
  {
    id: "pro",
    name: "Kessel Pro",
    tagline: "Two boilers. Total control.",
    priceCents: 89900,
  },
] as const satisfies readonly Model[];

export type ModelId = (typeof models)[number]["id"];

/** The model shown in the hero and the Buy section. */
export const featuredModelId: ModelId = "one";

type Spec = {
  value: number;
  /** Digits after the decimal point while counting: 0 → "25", 1 → "1.2". */
  decimals: number;
  unit: string;
  label: string;
};

export const specs = [
  { value: 25, decimals: 0, unit: "s", label: "to first shot" },
  { value: 9, decimals: 0, unit: "bar", label: "of pressure" },
  { value: 58, decimals: 0, unit: "mm", label: "pro portafilter" },
  { value: 1.2, decimals: 1, unit: "L", label: "of water" },
] as const satisfies readonly Spec[];

/** A comparison cell: text, or true / false rendered as ✓ / —. */
export type CompareValue = string | boolean;

type CompareRow = {
  label: string;
  values: Record<ModelId, CompareValue>;
};

// Price is not a row here: it comes from models[].priceCents.
export const compareRows: readonly CompareRow[] = [
  {
    label: "Boiler",
    values: { mini: "Stainless steel", one: "Copper", pro: "Dual copper" },
  },
  { label: "Heat-up time", values: { mini: "45 s", one: "25 s", pro: "25 s" } },
  {
    label: "Temperature control",
    values: { mini: "Fixed", one: "PID ±1 °C", pro: "PID ±0.5 °C with display" },
  },
  {
    label: "Steam wand",
    values: { mini: false, one: true, pro: "Independent" },
  },
  { label: "Water tank", values: { mini: "0.9 L", one: "1.2 L", pro: "1.8 L" } },
  { label: "Pressure gauge", values: { mini: false, one: false, pro: true } },
  { label: "Portafilter", values: { mini: "54 mm", one: "58 mm", pro: "58 mm" } },
];
