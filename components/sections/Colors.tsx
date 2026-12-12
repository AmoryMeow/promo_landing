import { ColorGallery } from "@/components/ui/ColorGallery";

export function Colors() {
  return (
    <section id="colors" aria-labelledby="colors-title" className="bg-neutral-100 px-6 py-24 md:py-32">
      <h2
        id="colors-title"
        className="text-center text-3xl font-semibold tracking-tight text-balance md:text-4xl"
      >
        Four colors. One copper heart.
      </h2>
      <ColorGallery />
    </section>
  );
}
