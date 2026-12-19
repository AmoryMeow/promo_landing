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
  count: 129,
  width: 510,
  height: 725,
} as const satisfies FrameSequenceData;

export const modesSequence = {
  path: "/frames/modes",
  extension: "avif",
  count: 72,
  width: 487,
  height: 642,
} as const satisfies FrameSequenceData;
