import type { ModeId } from "@/lib/product";

type Scene = {
  name: string;
  modeId: ModeId;
  brightness: number;
};

export const scenes = [
  { name: "Movie night", modeId: "night", brightness: 20 },
  { name: "Sunday read", modeId: "read", brightness: 70 },
  { name: "Deep work", modeId: "focus", brightness: 100 },
] as const satisfies readonly Scene[];

type Schedule = {
  name: string;
  time: string;
  days: string;
};

export const schedules = [
  { name: "Wake-up light", time: "7:00", days: "Weekdays" },
  { name: "Wind down", time: "22:30", days: "Every day" },
] as const satisfies readonly Schedule[];
