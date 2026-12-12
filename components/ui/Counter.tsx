"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type CounterProps = {
  value: number;
  decimals: number;
};

export function Counter({ value, decimals }: CounterProps) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const final = value.toFixed(decimals);

  useGSAP(() => {
    const element = numberRef.current;
    if (!element) return;

    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const state = { value: 0 };
      element.textContent = state.value.toFixed(decimals);

      gsap.to(state, {
        value,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 85%", once: true },
        onUpdate: () => {
          element.textContent = state.value.toFixed(decimals);
        },
      });

      return () => {
        element.textContent = final;
      };
    });
  });

  return (
    <>
      <span aria-hidden="true" className="inline-grid tabular-nums">
        <span className="invisible col-start-1 row-start-1">{final}</span>
        <span ref={numberRef} className="col-start-1 row-start-1">
          {final}
        </span>
      </span>
      <span className="sr-only">{final}</span>
    </>
  );
}
