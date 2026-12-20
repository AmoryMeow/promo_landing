import { ColorGallery } from "@/components/ui/ColorGallery";
import { SectionTitle } from "@/components/ui/SectionHeading";

export function Colors() {
  return (
    <section id="colors" aria-labelledby="colors-title">
      <ColorGallery>
        <SectionTitle id="colors-title" className="text-center">
          Five colors. One&nbsp;warm&nbsp;glow.
        </SectionTitle>
      </ColorGallery>
    </section>
  );
}
