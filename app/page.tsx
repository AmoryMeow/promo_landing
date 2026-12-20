import { AppSync } from "@/components/sections/AppSync";
import { Buy } from "@/components/sections/Buy";
import { Colors } from "@/components/sections/Colors";
import { Compare } from "@/components/sections/Compare";
import { Exploded } from "@/components/sections/Exploded";
import { Hero } from "@/components/sections/Hero";
import { Modes } from "@/components/sections/Modes";
import { Rooms } from "@/components/sections/Rooms";
import { Specs } from "@/components/sections/Specs";
import { ScrollTimelineFallback } from "@/components/ui/ScrollTimelineFallback";

export default function Home() {
  return (
    <main>
      <Hero />
      <Exploded />
      <Modes />
      <AppSync />
      <Rooms />
      <Specs />
      <Colors />
      <Compare />
      <Buy />
      <ScrollTimelineFallback />
    </main>
  );
}
