export type FrameSequenceData = {
  path: string;
  count: number;
  width: number;
  height: number;
};

export const explodedSequence = {
  path: "/frames/exploded",
  count: 72,
  width: 404,
  height: 529,
} as const satisfies FrameSequenceData;

export const turntableSequence = {
  path: "/frames/turntable",
  count: 72,
  width: 520,
  height: 505,
} as const satisfies FrameSequenceData;
