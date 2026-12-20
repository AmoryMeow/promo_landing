"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  // Async decoding can flash when the loop jumps to another copy of the image.
  decoding: "sync",
  sizes: "(min-width: 768px) 100vw, 240vw",
  // On tall screens the crop keeps the lamp in the middle.
  className: "object-cover object-[68%_70%]",
} as const;

// Copies of the last and first rooms around the real ones. Once a copy is fully
// in view, the track jumps to the same real room, so the loop has no visible seam.
const loopedSlides = [
  { index: rooms.length - 1, isCopy: true },
  ...rooms.map((_, index) => ({ index, isCopy: false })),
  { index: 0, isCopy: true },
];
const plainSlides = loopedSlides.filter((slide) => !slide.isCopy);

export function RoomCarousel({ children }: { children: React.ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const currentRef = useRef(0);
  const [isNear, setIsNear] = useState(false);
  const [current, setCurrent] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const slides = isNear ? loopedSlides : plainSlides;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !isNear) return;
    const showCurrent = () => scrollToSlide(currentRef.current + 1, "instant");
    showCurrent();

    // A narrower window moves the scroll position to another slide.
    const observer = new ResizeObserver(showCurrent);
    observer.observe(track);
    return () => observer.disconnect();
  }, [isNear]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const visible = new Set<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        const [slide] = visible;
        if (!slide) {
          setLit(null);
          return;
        }
        const { index } = slides[[...track.children].indexOf(slide)];
        currentRef.current = index;
        setCurrent(index);
        setLit(index);
      },
      { threshold: 0.6 },
    );
    for (const slide of track.children) observer.observe(slide);
    return () => observer.disconnect();
  }, [slides]);

  function scrollToSlide(position: number, behavior?: ScrollBehavior) {
    const track = trackRef.current;
    const slide = track?.children[position];
    if (!track || !(slide instanceof HTMLElement)) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: slide.offsetLeft,
      behavior: behavior ?? (reduceMotion ? "instant" : "smooth"),
    });
  }

  function step(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const position = Math.round(track.scrollLeft / track.clientWidth);
    const { index, isCopy } = slides[position];
    if (isCopy) scrollToSlide(index + 1, "instant");
    scrollToSlide((isCopy ? index + 1 : position) + direction);
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track || !isNear) return;
    const end = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft < 1) scrollToSlide(rooms.length, "instant");
    else if (track.scrollLeft > end - 1) scrollToSlide(1, "instant");
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }

  return (
    <div className="group relative aspect-3/4 w-full overflow-hidden md:aspect-2/1 md:max-h-[80svh]">
      <ul
        ref={trackRef}
        tabIndex={0}
        aria-label="Rooms"
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        data-lenis-prevent-horizontal
        className="peer relative flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map(({ index, isCopy }, position) => {
          const { id, alt } = rooms[index];
          const loading = isNear ? "eager" : "lazy";
          return (
            <li
              key={isCopy ? `copy-${position}` : id}
              aria-hidden={isCopy}
              className="relative size-full shrink-0 snap-center snap-always"
            >
              <Image {...imageProps} src={images[id].off} alt="" loading={loading} />
              <div
                className={`absolute inset-0 ease-out motion-safe:transition-opacity motion-safe:duration-1000 ${
                  lit === index ? "opacity-100 motion-safe:delay-300" : "opacity-0"
                }`}
              >
                <Image {...imageProps} src={images[id].on} alt={alt} loading={loading} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/70 via-black/35 to-transparent px-6 pt-8 pb-20 md:px-16 md:pt-16 md:pb-24">
        {children}
      </div>

      <ArrowButton label="Previous room" className="left-3 md:left-6" onClick={() => step(-1)}>
        <path d="m15 6-6 6 6 6" />
      </ArrowButton>
      <ArrowButton label="Next room" className="right-3 md:right-6" onClick={() => step(1)}>
        <path d="m9 6 6 6-6 6" />
      </ArrowButton>

      <p aria-live="polite" className="sr-only">
        {rooms[current].name}
      </p>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-linear-to-t from-black/50 to-transparent pt-12 pb-4 md:pb-6">
        <div className="pointer-events-auto flex">
          {rooms.map(({ id, name }, index) => (
            <button
              key={id}
              type="button"
              aria-label={`Show ${name}`}
              aria-current={index === current}
              onClick={() => scrollToSlide(isNear ? index + 1 : index)}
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

      {/* The slides would cover an outline on the list itself. */}
      <div className="pointer-events-none absolute inset-1 hidden rounded-lg border-2 border-white peer-focus-visible:block" />
    </div>
  );
}

type ArrowButtonProps = {
  label: string;
  className: string;
  onClick: () => void;
  children: React.ReactNode;
};

function ArrowButton({ label, className, onClick, children }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/35 opacity-0 ring-1 ring-white/25 backdrop-blur-md transition duration-300 group-hover:opacity-100 hover:bg-black/60 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 md:size-14 pointer-coarse:opacity-100 ${className}`}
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
