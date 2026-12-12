import { Counter } from "@/components/ui/Counter";
import { specs } from "@/lib/product";

export function Specs() {
  return (
    <section id="specs" aria-labelledby="specs-title" className="bg-white px-6 py-24 md:py-32">
      <h2
        id="specs-title"
        className="text-center text-3xl font-semibold tracking-tight text-balance md:text-4xl"
      >
        Small on the counter. Big where it counts.
      </h2>

      <dl className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-12 text-center md:grid-cols-4">
        {specs.map((spec) => (
          <div key={spec.label} className="flex flex-col-reverse">
            <dt className="mt-2 text-neutral-500">{spec.label}</dt>
            <dd className="text-5xl font-semibold tracking-tight md:text-6xl">
              <Counter value={spec.value} decimals={spec.decimals} />
              <span className="ml-1 text-2xl font-medium text-neutral-500 md:text-3xl">
                {spec.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
