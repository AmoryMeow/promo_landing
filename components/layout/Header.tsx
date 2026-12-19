import { SectionLink } from "@/components/ui/SectionLink";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-white/70 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex h-12 max-w-5xl items-center justify-between px-6"
      >
        <SectionLink section="hero" className="text-lg font-semibold tracking-tight">
          lumen
        </SectionLink>
        <SectionLink
          section="buy"
          className="rounded-full bg-copper px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Buy
        </SectionLink>
      </nav>
    </header>
  );
}
