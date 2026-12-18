import Image, { type StaticImageData } from "next/image";
import go from "@/assets/models/go.png";
import lumen from "@/assets/models/lumen.png";
import pro from "@/assets/models/pro.png";
import { formatPrice } from "@/lib/format";
import { compareRows, featuredModelId, models, type CompareValue, type ModelId } from "@/lib/product";

type Model = (typeof models)[number];

const images: Record<ModelId, StaticImageData> = { go, lumen, pro };

export function Compare() {
  return (
    <section id="compare" aria-labelledby="compare-title" className="bg-white px-6 py-24 md:py-32">
      <h2
        id="compare-title"
        className="text-center text-3xl font-semibold tracking-tight text-balance md:text-4xl"
      >
        Which Lumen is right for you?
      </h2>

      <ul className="-mx-6 mt-12 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 md:hidden">
        {models.map((model) => (
          <li key={model.id} className="relative w-[85%] shrink-0 snap-start rounded-3xl bg-neutral-50 p-6">
            <ModelHeading model={model} />
            <dl className="mt-6">
              {compareRows.map((row) => (
                <div
                  key={row.label}
                  className="flex justify-between gap-4 border-t border-neutral-200 py-3 text-sm"
                >
                  <dt className="text-neutral-500">{row.label}</dt>
                  <dd className="text-right">
                    <CompareCell value={row.values[model.id]} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      <table className="mx-auto mt-16 hidden w-full max-w-5xl border-collapse text-left md:table">
        <caption className="sr-only">Comparison of Lumen models</caption>

        <thead>
          <tr>
            <td className="w-1/4" />
            {models.map((model) => (
              <th key={model.id} scope="col" className="w-1/4 px-4 pb-8 align-top font-normal">
                <ModelHeading model={model} />
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {compareRows.map((row) => (
            <tr key={row.label} className="border-t border-neutral-200">
              <th scope="row" className="py-4 pr-4 text-sm font-medium text-neutral-500">
                {row.label}
              </th>
              {models.map((model) => (
                <td key={model.id} className="px-4 py-4">
                  <CompareCell value={row.values[model.id]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function ModelHeading({ model }: { model: Model }) {
  return (
    <>
      <Image
        src={images[model.id]}
        alt=""
        sizes="(min-width: 768px) 25vw, 70vw"
        className="mb-6 h-auto w-full"
      />
      <span className="block text-xl font-semibold">{model.name}</span>
      <span className="mt-1 block text-sm text-neutral-500">{model.tagline}</span>
      <span className="mt-3 block text-lg">{formatPrice(model.priceCents)}</span>
      {model.id === featuredModelId && (
        <span className="mt-2 inline-block rounded-full bg-copper/10 px-2.5 py-0.5 text-xs font-medium text-copper">
          Most popular
        </span>
      )}
    </>
  );
}

function CompareCell({ value }: { value: CompareValue }) {
  if (typeof value === "string") {
    return value;
  }

  return (
    <>
      <span aria-hidden="true" className={value ? "text-copper" : "text-neutral-300"}>
        {value ? "✓" : "—"}
      </span>
      <span className="sr-only">{value ? "Yes" : "No"}</span>
    </>
  );
}
