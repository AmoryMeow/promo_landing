import { PhoneMockup } from "@/components/ui/PhoneMockup";
import { SectionLead, SectionTitle } from "@/components/ui/SectionHeading";

export function AppSync() {
  return (
    <section
      id="app"
      aria-labelledby="app-title"
      className="overflow-hidden bg-neutral-950 px-6 py-24 text-white md:py-32"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-16 md:grid-cols-2">
        <div className="text-center md:text-left">
          <SectionTitle id="app-title">Your light, remembered.</SectionTitle>
          <SectionLead className="text-neutral-400">
            Lumen syncs with the app over Bluetooth and Wi-Fi. Save a scene once and bring it back
            with a tap, on a schedule, or from the touch ring.
          </SectionLead>
        </div>

        <PhoneMockup />
      </div>
    </section>
  );
}
