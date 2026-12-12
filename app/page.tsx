import { Buy } from "@/components/sections/Buy";
import { Colors } from "@/components/sections/Colors";
import { Compare } from "@/components/sections/Compare";
import { Exploded } from "@/components/sections/Exploded";
import { Hero } from "@/components/sections/Hero";
import { Sequence } from "@/components/sections/Sequence";
import { Specs } from "@/components/sections/Specs";

export default function Home() {
  return (
    <main>
      <Hero />
      <Exploded />
      <Sequence />
      <Specs />
      <Colors />
      <Compare />
      <Buy />
    </main>
  );
}
