import { RoomCarousel } from "@/components/ui/RoomCarousel";

export function Rooms() {
  return (
    <section id="rooms" aria-labelledby="rooms-title" className="bg-neutral-950 text-white">
      <RoomCarousel>
        <div className="text-center md:text-left">
          <h2
            id="rooms-title"
            className="text-3xl font-semibold tracking-tight text-balance md:text-5xl"
          >
            At home in any room.
          </h2>
          <p className="mt-2 text-neutral-200 md:mt-4 md:text-lg">
            Set it down, tap the ring, and the evening gets warmer.
          </p>
        </div>
      </RoomCarousel>
    </section>
  );
}
