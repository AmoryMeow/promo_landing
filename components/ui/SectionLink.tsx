"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type SectionLinkProps = {
  section: string;
  className?: string;
  children: ReactNode;
};

export function SectionLink({ section, className, children }: SectionLinkProps) {
  const pathname = usePathname();

  // On the home page Lenis scrolls to plain anchors; next/link would scroll at the same time.
  if (pathname === "/") {
    return (
      <a href={`#${section}`} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={`/#${section}`} className={className}>
      {children}
    </Link>
  );
}
