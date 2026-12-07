"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { anneauFocus } from "./styles";

export function LienNav({ href, children }: { href: string; children: React.ReactNode }) {
  const actif = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={`inline-flex items-center gap-2 rounded-ds px-4 py-2 text-[15px] font-medium transition-colors ${anneauFocus} ${
        actif ? "bg-white/15 text-white" : "text-secondaire hover:bg-white/15 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
