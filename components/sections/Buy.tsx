import { formatPrice } from "@/lib/format";
import { featuredModelId, models } from "@/lib/product";

export function Buy() {
  const model = models.find((m) => m.id === featuredModelId)!;

  return (
    <section id="buy" aria-labelledby="buy-title" className="bg-chalk py-32 text-center">
      <h2 id="buy-title" className="text-4xl font-semibold">
        {model.name}
      </h2>
      <p className="mt-2 text-xl text-neutral-600">From {formatPrice(model.priceCents)}</p>
    </section>
  );
}
