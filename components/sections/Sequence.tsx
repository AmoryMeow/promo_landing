import { FrameSequence } from "@/components/ui/FrameSequence";
import { turntableSequence } from "@/lib/sequences";

export function Sequence() {
  return (
    <section
      id="sequence"
      aria-labelledby="sequence-title"
      className="relative h-[300vh] bg-neutral-900 text-white"
    >
      <div className="sticky top-0 flex h-svh flex-col items-center px-6 pt-20 pb-10 text-center">
        <h2 id="sequence-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
          Every angle
        </h2>
        <p className="mt-3 max-w-md text-neutral-400">
          No vents, no clutter. Just a calm shape that belongs on your counter.
        </p>

        <div className="relative my-6 w-full max-w-3xl flex-1">
          <FrameSequence
            sequence={turntableSequence}
            label="Kessel One turning a full circle, shown from every side."
          />
        </div>
      </div>
    </section>
  );
}
