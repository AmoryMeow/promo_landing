import { PhoneMockup } from "@/components/ui/PhoneMockup";

export function AppSync() {
  return (
    <section
      id="app"
      aria-labelledby="app-title"
      className="overflow-hidden bg-neutral-950 px-6 py-24 text-white md:py-32"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-16 md:grid-cols-2">
        <div className="text-center md:text-left">
          <h2 id="app-title" className="text-3xl font-semibold tracking-tight md:text-5xl">
            Your light, remembered.
          </h2>
          <p className="mt-4 text-lg text-neutral-400">
            Lumen syncs with the app over Bluetooth and Wi-Fi. Save a scene once and bring it back
            with a tap, on a schedule, or from the touch ring.
          </p>
          <p className="mt-6 text-sm text-neutral-500">Try it: the preview is live.</p>
        </div>

        <PhoneMockup />
      </div>
    </section>
  );
}
