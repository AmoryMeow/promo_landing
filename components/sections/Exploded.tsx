import { FrameSequence } from "@/components/ui/FrameSequence";
import { features } from "@/lib/product";
import { explodedSequence } from "@/lib/sequences";

const calloutSpan = 100 / features.length;

export function Exploded() {
  return (
    <section
      id="exploded"
      aria-labelledby="exploded-title"
      className="scene relative h-[400vh] bg-neutral-950 text-white"
    >
      <div className="sticky top-0 mx-auto grid h-svh max-w-5xl grid-rows-[auto_minmax(0,1fr)_auto] justify-items-center px-6 pt-20 pb-10 md:grid-cols-2 md:grid-rows-2 md:justify-items-start md:gap-x-12 md:pt-16 md:pb-4">
        <h2
          id="exploded-title"
          className="text-3xl font-semibold tracking-tight md:self-end md:text-5xl"
        >
          Inside Lumen
        </h2>

        <div className="relative my-6 w-full md:col-start-2 md:row-span-2 md:row-start-1 md:my-0">
          <FrameSequence
            sequence={explodedSequence}
            label="Lumen taking itself apart: the shade lifts off the LED board and diffuser, and the base opens to show the battery and circuit board."
          />
        </div>

        <ul className="callouts max-w-md text-center md:mt-6 md:self-start md:text-left">
          {features.map((feature, index) => (
            <li
              key={feature.title}
              className={index === 0 ? "callout callout-first" : "callout"}
              style={{
                animationRangeStart: `contain ${index * calloutSpan}%`,
                animationRangeEnd: `contain ${(index + 1) * calloutSpan}%`,
              }}
            >
              <span className="font-semibold text-accent-light">{feature.title}</span>{" "}
              <span className="text-neutral-300">{feature.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
