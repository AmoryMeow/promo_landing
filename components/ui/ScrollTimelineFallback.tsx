"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Matches the paused 1s animations in globals.css.
const DURATION = 1000;

function seek(element: HTMLElement, sceneProgress: number) {
  const styles = getComputedStyle(element);
  const from = Number(styles.getPropertyValue("--from")) / 100;
  const to = Number(styles.getPropertyValue("--to")) / 100;
  const progress = gsap.utils.clamp(0, 1, (sceneProgress - from) / (to - from));
  for (const animation of element.getAnimations()) animation.currentTime = progress * DURATION;
}

export function ScrollTimelineFallback() {
  useGSAP(() => {
    if (CSS.supports("animation-timeline: view()")) return;

    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      for (const scene of gsap.utils.toArray<HTMLElement>(".scene")) {
        const elements = scene.querySelectorAll<HTMLElement>(".callout, .mode-tick");
        const update = ({ progress }: ScrollTrigger) =>
          elements.forEach((element) => seek(element, progress));

        ScrollTrigger.create({
          trigger: scene,
          start: "top top",
          end: "bottom bottom",
          onUpdate: update,
          onRefresh: update,
        });
      }
    });
  });

  return null;
}
