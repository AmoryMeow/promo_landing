"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import type { FrameSequenceData } from "@/lib/sequences";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type FrameSequenceProps = {
  sequence: FrameSequenceData;
  label: string;
};

function frameUrl(sequence: FrameSequenceData, index: number) {
  return `${sequence.path}/${String(index).padStart(3, "0")}.${sequence.extension}`;
}

function pageLoaded() {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
}

export function FrameSequence({ sequence, label }: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    const context = canvas?.getContext("2d");
    if (!canvas || !section || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = window.matchMedia("(max-width: 767px)").matches ? 2 : 1;
    const lastFrame = sequence.count - 1;
    const state = { frame: reduceMotion ? lastFrame : 0 };
    const frames: HTMLImageElement[] = [];
    const ready: boolean[] = [];
    let cancelled = false;

    const currentIndex = () => Math.floor(Math.round(state.frame) / step) * step;

    const draw = () => {
      let index = currentIndex();
      while (index > 0 && !ready[index]) index -= step;
      const image = frames[index];
      if (!ready[index] || !image) return;

      const { width, height } = canvas;
      const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      context.clearRect(0, 0, width, height);
      context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    };

    const loadFrame = (index: number) => {
      const image = new Image();
      image.src = frameUrl(sequence, index);
      frames[index] = image;
      image
        .decode()
        .then(() => {
          if (cancelled) return;
          ready[index] = true;
          if (index === 0 || index === currentIndex()) draw();
        })
        .catch(() => {});
    };

    const loadAll = () => {
      loadFrame(0);
      pageLoaded().then(() => {
        for (let index = step; index <= lastFrame && !cancelled; index += step) loadFrame(index);
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      draw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    ScrollTrigger.create({
      trigger: section,
      start: "top bottom+=100%",
      once: true,
      onEnter: loadAll,
    });

    if (!reduceMotion) {
      gsap.to(state, {
        frame: lastFrame,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  });

  // Out of the flow: otherwise the canvas bitmap size keeps the parent from shrinking.
  return (
    <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 size-full" />
  );
}
