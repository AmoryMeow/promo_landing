import { FrameSequence } from "@/components/ui/FrameSequence";
import { SectionLead, SectionTitle } from "@/components/ui/SectionHeading";
import { modes } from "@/lib/product";
import { scrollRange } from "@/lib/scroll-range";
import { modesSequence } from "@/lib/sequences";

const coolest = Math.max(...modes.map((mode) => mode.kelvin));
const warmest = Math.min(...modes.map((mode) => mode.kelvin));
const scalePosition = (kelvin: number) => ((kelvin - warmest) / (coolest - warmest)) * 100;
const scaleGradient = `linear-gradient(to right, ${modes
  .map((mode) => `${mode.hex} ${scalePosition(mode.kelvin)}%`)
  .join(", ")})`;

function modeRange(index: number) {
  const center = ((index + 1) / modes.length) * 100;
  const isLast = index === modes.length - 1;
  return scrollRange(center - (isLast ? 12 : 10), isLast ? 100 : center + 12);
}

export function Modes() {
  return (
    <section
      id="modes"
      aria-labelledby="modes-title"
      className="scene relative h-[400vh] bg-black text-white"
    >
      <div className="sticky top-0 flex h-svh flex-col items-center px-6 pt-20 pb-10 text-center">
        <SectionTitle id="modes-title">A light for every hour.</SectionTitle>
        <SectionLead className="max-w-md text-neutral-400">
          Four modes, from a faint night glow to crisp daylight. Tap the ring or pick one in the
          app.
        </SectionLead>

        <div className="relative my-6 w-full max-w-3xl flex-1">
          <FrameSequence
            sequence={modesSequence}
            label="Lumen switching on and moving through its modes, from a dim amber Night glow to cool, bright Focus light."
          />
        </div>

        <div
          aria-hidden="true"
          className="relative mb-6 h-1 w-full shrink-0 max-w-xs rounded-full"
          style={{ backgroundImage: scaleGradient }}
        >
          {modes.map((mode, index) => (
            <span
              key={mode.id}
              className="mode-tick absolute top-1/2 size-3 -translate-1/2 rounded-full border-2 border-black bg-white"
              style={{
                left: `${scalePosition(mode.kelvin)}%`,
                ...modeRange(index),
              }}
            />
          ))}
        </div>

        <ul className="callouts max-w-md">
          {modes.map((mode, index) => (
            <li key={mode.id} className="callout" style={modeRange(index)}>
              <span className="font-semibold">{mode.name}</span>{" "}
              <span className="text-neutral-500 tabular-nums">{mode.kelvin} K</span>
              <span className="block text-neutral-300">{mode.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
