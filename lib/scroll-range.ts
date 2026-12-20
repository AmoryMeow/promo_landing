import type { CSSProperties } from "react";

/** Part of the scene's scroll, in percent, during which an element animates. */
export function scrollRange(from: number, to: number) {
  return { "--from": from, "--to": to } as CSSProperties;
}
