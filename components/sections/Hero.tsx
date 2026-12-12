import Image from "next/image";
import heroImage from "@/assets/colors/graphite.png";

export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="flex h-svh flex-col items-center overflow-hidden bg-white px-6 pt-24 text-center"
    >
      <h1
        id="hero-title"
        className="text-5xl font-semibold tracking-tight text-balance motion-safe:animate-fade-up md:text-7xl"
      >
        Small machine. Serious espresso.
      </h1>
      <p className="mt-4 text-lg text-neutral-500 motion-safe:animate-fade-up motion-safe:[animation-delay:150ms] md:text-xl">
        A copper heart, a precise hand, and nothing you don&apos;t need.
      </p>
      <div className="relative mt-8 w-full flex-1 motion-safe:animate-rise">
        <Image
          src={heroImage}
          alt="Kessel One espresso machine in Graphite"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 768px) 50vw, 90vw"
          className="object-contain object-bottom"
        />
      </div>
    </section>
  );
}
