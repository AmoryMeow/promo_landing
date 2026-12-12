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
  return `${sequence.path}/${String(index).padStart(3, "0")}.webp`;
}

export function FrameSequence({ sequence, label }: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    const context = canvas?.getContext("2d");
    if (!canvas || !section || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { frame: reduceMotion ? sequence.count - 1 : 0 };
    const frames: HTMLImageElement[] = [];

    const draw = () => {
      let index = Math.round(state.frame);
      while (index > 0 && !frames[index]?.complete) index--;
      const image = frames[index];
      if (!image?.complete || image.naturalWidth === 0) return;

      const { width, height } = canvas;
      const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      context.clearRect(0, 0, width, height);
      context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    };

    const load = () => {
      for (let i = 0; i < sequence.count; i++) {
        const image = new Image();
        image.onload = () => {
          if (i === Math.round(state.frame) || i === 0) draw();
        };
        image.src = frameUrl(sequence, i);
        frames[i] = image;
      }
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
      onEnter: load,
    });

    if (!reduceMotion) {
      gsap.to(state, {
        frame: sequence.count - 1,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
    }

    return () => observer.disconnect();
  });

  return <canvas ref={canvasRef} role="img" aria-label={label} className="size-full" />;
}
