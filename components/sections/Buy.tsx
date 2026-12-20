import { createCheckout } from "@/app/actions/checkout";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { SectionLead, SectionTitle } from "@/components/ui/SectionHeading";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { formatPrice } from "@/lib/format";
import { featuredModelId, models } from "@/lib/product";

export function Buy() {
  return (
    <section id="buy" aria-labelledby="buy-title" className="bg-mist px-6 py-24 md:py-32">
      <div className="mx-auto max-w-xl text-center">
        <SectionTitle id="buy-title">Bring Lumen home.</SectionTitle>
        <SectionLead className="text-neutral-600">Free shipping and 30-day returns.</SectionLead>
      </div>

      <form action={createCheckout} className="mx-auto mt-12 max-w-xl space-y-10">
        <fieldset>
          <legend className="text-sm font-medium text-neutral-600">Model</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {models.map((model) => (
              <label
                key={model.id}
                className="cursor-pointer rounded-2xl border border-black/10 bg-white p-4 transition-shadow has-checked:border-accent has-checked:ring-2 has-checked:ring-accent/30 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="modelId"
                  value={model.id}
                  defaultChecked={model.id === featuredModelId}
                  className="sr-only"
                />
                <span className="block font-semibold">{model.name}</span>
                <span className="mt-1 block text-neutral-600">{formatPrice(model.priceCents)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-neutral-600">Color</legend>
          <div className="mt-4">
            <ColorPicker name="colorId" />
          </div>
        </fieldset>

        <div>
          <SubmitButton pendingText="Opening checkout…">Buy</SubmitButton>
          <p className="mt-3 text-center text-xs text-balance text-neutral-600">
            Stripe test mode: no real charges. Use card{" "}
            <span className="whitespace-nowrap">4242 4242 4242 4242</span>.
          </p>
        </div>
      </form>
    </section>
  );
}
