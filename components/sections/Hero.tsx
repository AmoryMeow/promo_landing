export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="flex h-svh flex-col items-center justify-center gap-4 bg-white text-center"
    >
      <h1 id="hero-title" className="text-5xl font-semibold tracking-tight">
        Small machine. Serious espresso.
      </h1>
      <p className="text-lg text-neutral-500">
        A copper heart, a precise hand, and nothing you don&apos;t need.
      </p>
    </section>
  );
}
