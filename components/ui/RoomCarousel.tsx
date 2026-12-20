"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import bedroomOff from "@/assets/rooms/bedroom-off.webp";
import bedroomOn from "@/assets/rooms/bedroom-on.webp";
import livingOff from "@/assets/rooms/living-off.webp";
import livingOn from "@/assets/rooms/living-on.webp";
import shelfOff from "@/assets/rooms/shelf-off.webp";
import shelfOn from "@/assets/rooms/shelf-on.webp";
import { rooms, type RoomId } from "@/lib/rooms";

const images: Record<RoomId, { off: StaticImageData; on: StaticImageData }> = {
  living: { off: livingOff, on: livingOn },
  bedroom: { off: bedroomOff, on: bedroomOn },
  shelf: { off: shelfOff, on: shelfOn },
};

const imageProps = {
  fill: true,
  sizes: "(min-width: 768px) 100vw, 240vw",
  // On tall screens the crop keeps the lamp in the middle.
  className: "object-cover object-[68%_70%]",
};

export function RoomCarousel({ children }: { children: React.ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const [lit, setLit] = useState<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = [...track.children];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = slides.indexOf(entry.target);
          if (entry.isIntersecting) {
            setCurrent(index);
            setLit(index);
          } else {
            setLit((previous) => (previous === index ? null : previous));
          }
        }
      },
      { threshold: 0.6 },
    );
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  function goTo(index: number) {
    const track = trackRef.current;
    const slide = track?.children[index];
    if (!track || !(slide instanceof HTMLElement)) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  const room = rooms[current];

  return (
    <div className="group relative aspect-3/4 w-full overflow-hidden md:aspect-2/1 md:max-h-[80svh]">
      <ul
        ref={trackRef}
        data-lenis-prevent-horizontal
        className="relative flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {rooms.map(({ id, alt }, index) => (
          <li key={id} className="relative size-full shrink-0 snap-center snap-always">
            <Image {...imageProps} src={images[id].off} alt="" />
            <div
              className={`absolute inset-0 ease-out motion-safe:transition-opacity motion-safe:duration-1000 ${
                lit === index ? "opacity-100 motion-safe:delay-300" : "opacity-0"
              }`}
            >
              <Image {...imageProps} src={images[id].on} alt={alt} />
            </div>
          </li>
        ))}
      </ul>

      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/70 via-black/35 to-transparent px-6 pt-8 pb-20 md:px-16 md:pt-16 md:pb-24">
        {children}
      </div>

      <ArrowButton
        label="Previous room"
        className="left-3 md:left-6"
        disabled={current === 0}
        onClick={() => goTo(current - 1)}
      >
        <path d="m15 6-6 6 6 6" />
      </ArrowButton>
      <ArrowButton
        label="Next room"
        className="right-3 md:right-6"
        disabled={current === rooms.length - 1}
        onClick={() => goTo(current + 1)}
      >
        <path d="m9 6 6 6-6 6" />
      </ArrowButton>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-linear-to-t from-black/70 to-transparent px-6 pt-16 pb-5 md:px-16 md:pt-24 md:pb-8">
        <p aria-live="polite">
          <span className="text-lg font-semibold">{room.name}</span>
          <span className="block text-sm text-neutral-300">{room.lamp}</span>
        </p>
        <div className="pointer-events-auto flex">
          {rooms.map(({ id, name }, index) => (
            <button
              key={id}
              type="button"
              aria-label={`Show ${name}`}
              aria-current={index === current}
              onClick={() => goTo(index)}
              className="grid h-8 cursor-pointer place-items-center px-1.5 focus-visible:outline-2 focus-visible:outline-white"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-500 ${
                  index === current ? "w-8 bg-white" : "w-3 bg-white/50"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type ArrowButtonProps = {
  label: string;
  className: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

function ArrowButton({ label, className, disabled, onClick, children }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`absolute top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/35 opacity-0 ring-1 ring-white/25 backdrop-blur-md transition duration-300 group-hover:opacity-100 hover:bg-black/60 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:pointer-events-none disabled:opacity-0! md:size-14 pointer-coarse:opacity-100 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  );
}
