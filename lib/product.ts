type Color = {
  id: string;
  name: string;
  hex: `#${string}`;
  backdrop: `#${string}`;
};

export const colors = [
  { id: "graphite", name: "Graphite", hex: "#2B2D30", backdrop: "#FFE3BD" },
  { id: "chalk", name: "Chalk", hex: "#E9E6E0", backdrop: "#DEC7AA" },
  { id: "sage", name: "Sage", hex: "#9AA79A", backdrop: "#DCEAD9" },
  { id: "terracotta", name: "Terracotta", hex: "#7A3B28", backdrop: "#F8DCCD" },
  { id: "steel", name: "Steel Blue", hex: "#4A6886", backdrop: "#D9E7F5" },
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
    id: "go",
    name: "Lumen Go",
    tagline: "Warm light, wherever you are.",
    priceCents: 12900,
  },
  {
    id: "lumen",
    name: "Lumen",
    tagline: "Every light you need, in one lamp.",
    priceCents: 19900,
  },
  {
    id: "pro",
    name: "Lumen Pro",
    tagline: "Brighter, longer, and it charges your phone.",
    priceCents: 29900,
  },
] as const satisfies readonly Model[];

export type ModelId = (typeof models)[number]["id"];

export const featuredModelId: ModelId = "lumen";

type Spec = {
  value: number;
  /** Digits after the decimal point while counting: 0 → "25", 1 → "1.2". */
  decimals: number;
  unit: string;
  label: string;
};

export const specs = [
  { value: 40, decimals: 0, unit: "h", label: "on a single charge" },
  { value: 800, decimals: 0, unit: "lm", label: "of soft, even light" },
  { value: 16, decimals: 0, unit: "", label: "scenes it remembers" },
  { value: 95, decimals: 0, unit: "CRI", label: "true-to-life color" },
] as const satisfies readonly Spec[];

export type CompareValue = string | boolean;

type CompareRow = {
  label: string;
  values: Record<ModelId, CompareValue>;
};

export const compareRows: readonly CompareRow[] = [
  { label: "Brightness", values: { go: "450 lm", lumen: "800 lm", pro: "1200 lm" } },
  {
    label: "Color temperature",
    values: { go: "2700 K warm", lumen: "1800–6500 K", pro: "1800–6500 K" },
  },
  { label: "Battery", values: { go: "20 h", lumen: "40 h", pro: "60 h" } },
  {
    label: "Light modes",
    values: { go: "Night, Relax", lumen: "All four", pro: "All four + custom" },
  },
  { label: "Saved scenes", values: { go: false, lumen: "16", pro: "32" } },
  { label: "Schedules and wake-up light", values: { go: false, lumen: true, pro: true } },
  { label: "Wireless phone charging", values: { go: false, lumen: false, pro: true } },
];

type Feature = {
  title: string;
  text: string;
};

export const features = [
  {
    title: "60 LEDs, two whites.",
    text: "Warm and cool chips blend into any shade from candlelight to daylight.",
  },
  { title: "Opal diffuser.", text: "No hot spots, no glare. Just a soft, even glow." },
  { title: "Brass touch ring.", text: "Slide to dim. Tap to switch modes." },
  { title: "40-hour battery.", text: "Charge it once and carry it room to room all week." },
] as const satisfies readonly Feature[];

type Mode = {
  id: string;
  name: string;
  kelvin: number;
  hex: `#${string}`;
  text: string;
};

export const modes = [
  {
    id: "night",
    name: "Night",
    kelvin: 1800,
    hex: "#FF8A2A",
    text: "A faint amber glow that won't wake anyone.",
  },
  {
    id: "relax",
    name: "Relax",
    kelvin: 2700,
    hex: "#FFB766",
    text: "Warm light for the end of the day.",
  },
  {
    id: "read",
    name: "Read",
    kelvin: 4000,
    hex: "#FFE9CC",
    text: "Neutral white that's easy on the eyes.",
  },
  {
    id: "focus",
    name: "Focus",
    kelvin: 6500,
    hex: "#D6E4FF",
    text: "Crisp, bright light for deep work.",
  },
] as const satisfies readonly Mode[];

export type ModeId = (typeof modes)[number]["id"];
