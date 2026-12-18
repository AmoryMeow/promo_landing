export type FrameSequenceData = {
  path: string;
  extension: "avif" | "webp";
  count: number;
  width: number;
  height: number;
};

export const explodedSequence = {
  path: "/frames/exploded",
  extension: "avif",
  count: 72,
  width: 356,
  height: 490,
} as const satisfies FrameSequenceData;

export const modesSequence = {
  path: "/frames/modes",
  extension: "avif",
  count: 72,
  width: 341,
  height: 420,
} as const satisfies FrameSequenceData;
