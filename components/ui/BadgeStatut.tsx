"use client";

import { useLayoutEffect, useRef } from "react";
import type { StatutPrevisionnel } from "@/types";

/**
 * Pilule indiquant si le prévisionnel est ouvert aux employés ou validé.
 * Quand le statut change sous les yeux de l'utilisateur (validation, réouverture), la pastille
 * change de couleur en 200ms et la pilule grandit de 95 % à 100 % en 250ms (DESIGN_SYSTEM.md, section 9).
 * Rien au chargement de la page ; couleur seule si l'utilisateur réduit les animations.
 */
export function BadgeStatut({ statut }: { statut: StatutPrevisionnel }) {
  const ouvert = statut === "ouvert";
  const ref = useRef<HTMLSpanElement>(null);
  const precedent = useRef(statut);

  useLayoutEffect(() => {
    if (precedent.current === statut) return;
    precedent.current = statut;
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const courbe = getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "ease-out";
    ref.current.animate([{ scale: "0.95" }, { scale: "1" }], { duration: 250, easing: courbe });
  }, [statut]);

  return (
    <span
      ref={ref}
      className="inline-flex items-center gap-2 rounded-full bg-secondaire px-4 py-1 text-sm font-medium text-primaire"
    >
      <span
        className={`h-2 w-2 rounded-full transition-colors duration-200 ease-out ${ouvert ? "bg-succes" : "bg-primaire"}`}
      />
      {ouvert ? "Prévisionnel ouvert" : "Prévisionnel validé"}
    </span>
  );
}
