import { FrameSequence } from "@/components/ui/FrameSequence";
import { features } from "@/lib/product";
import { explodedSequence } from "@/lib/sequences";

export function Exploded() {
  return (
    <section
      id="exploded"
      aria-labelledby="exploded-title"
      className="exploded relative h-[400vh] bg-neutral-950 text-white"
    >
      <div className="sticky top-0 flex h-svh flex-col items-center px-6 pt-20 pb-10">
        <h2 id="exploded-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
          Inside Lumen
        </h2>

        <div className="relative my-6 w-full max-w-3xl flex-1">
          <FrameSequence
            sequence={explodedSequence}
            label="Lumen taking itself apart: the shade lifts off the LED board and diffuser, and the base opens to show the battery and circuit board."
          />
        </div>

        <ul className="callouts max-w-md text-center">
          {features.map((feature, index) => (
            <li
              key={feature.title}
              className="callout"
              style={{
                animationRangeStart: `contain ${10 + index * 22}%`,
                animationRangeEnd: `contain ${30 + index * 22}%`,
              }}
            >
              <span className="font-semibold text-copper">{feature.title}</span>{" "}
              <span className="text-neutral-300">{feature.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
