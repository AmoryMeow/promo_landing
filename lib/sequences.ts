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
  width: 404,
  height: 529,
} as const satisfies FrameSequenceData;

export const turntableSequence = {
  path: "/frames/turntable",
  extension: "avif",
  count: 72,
  width: 520,
  height: 505,
} as const satisfies FrameSequenceData;
