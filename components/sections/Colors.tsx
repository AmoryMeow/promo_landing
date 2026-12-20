import { ColorGallery } from "@/components/ui/ColorGallery";

export function Colors() {
  return (
    <section id="colors" aria-labelledby="colors-title">
      <ColorGallery>
        <h2
          id="colors-title"
          className="text-center text-3xl font-semibold tracking-tight text-balance md:text-4xl"
        >
          Five colors. One warm glow.
        </h2>
      </ColorGallery>
    </section>
  );
}
