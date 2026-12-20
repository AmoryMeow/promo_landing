import { RoomCarousel } from "@/components/ui/RoomCarousel";
import { SectionLead, SectionTitle } from "@/components/ui/SectionHeading";

export function Rooms() {
  return (
    <section id="rooms" aria-labelledby="rooms-title" className="bg-neutral-950 text-white">
      <RoomCarousel>
        <div className="text-center md:text-left">
          <SectionTitle id="rooms-title">At home in any room.</SectionTitle>
          <SectionLead className="text-neutral-200">
            Set it down, tap the ring, and the evening gets warmer.
          </SectionLead>
        </div>
      </RoomCarousel>
    </section>
  );
}
