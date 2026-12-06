"use client";

import { useDraggable } from "@dnd-kit/core";
import { useLayoutEffect, useRef } from "react";
import { formaterDate } from "@/lib/regles/periodes";
import { LIBELLES_TYPE, type Periode, type TypeConge } from "@/types";

const couleurs: Record<TypeConge, string> = { CA: "bg-ca", CT: "bg-ct", RECUP: "bg-recup" };

type Props = {
  periode: Periode;
  nomEmploye: string;
  /** Position dans le mois affiché, en index de jour (0 = premier jour). */
  debutIndex: number;
  finIndex: number;
  nbJours: number;
  coupeAvant: boolean;
  coupeApres: boolean;
  enAttente: boolean;
  selectionnee: boolean;
  onSelection: () => void;
};

/** Barre de congé déplaçable horizontalement. Un clic ouvre la modification. */
export function BarrePeriode(props: Props) {
  const { periode, nomEmploye, debutIndex, finIndex, nbJours } = props;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: periode.id,
    data: { periode },
  });

  const gauche = (Math.max(debutIndex, 0) / nbJours) * 100;
  const largeur = ((Math.min(finIndex, nbJours - 1) - Math.max(debutIndex, 0) + 1) / nbJours) * 100;
  const libelle = `${nomEmploye} : ${periode.type} (${LIBELLES_TYPE[periode.type]}) du ${formaterDate(
    periode.date_debut,
  )} au ${formaterDate(periode.date_fin)}`;

  const refBarre = useRef<HTMLButtonElement | null>(null);
  useGlissementAuDepot(refBarre, isDragging, transform?.x ?? 0, gauche);

  return (
    <button
      ref={(el) => {
        setNodeRef(el);
        refBarre.current = el;
      }}
      type="button"
      {...listeners}
      {...attributes}
      onClick={props.onSelection}
      title={`${libelle}. Glissez pour déplacer, cliquez pour modifier.`}
      aria-label={libelle}
      aria-pressed={props.selectionnee}
      style={{
        left: `calc(${gauche}% + 1px)`,
        width: `calc(${largeur}% - 2px)`,
        transform: transform ? `translate3d(${transform.x}px, 0, 0)` : undefined,
      }}
      className={[
        "absolute top-1.5 bottom-1.5 z-10 flex items-center overflow-hidden px-2 text-xs font-bold whitespace-nowrap text-white",
        couleurs[periode.type],
        props.coupeAvant ? "rounded-r-ds" : props.coupeApres ? "rounded-l-ds" : "rounded-ds",
        "transition-[box-shadow,opacity] duration-150 ease-out",
        isDragging ? "z-20 cursor-grabbing opacity-90 shadow-lg" : "cursor-grab hover:shadow-md",
        props.enAttente ? "opacity-60" : "",
        props.selectionnee ? "ring-[3px] ring-accent" : "",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-secondaire",
      ].join(" ")}
    >
      {periode.type}
    </button>
  );
}

/** Courbe par défaut du design system (section 9), lue dans le thème pour ne pas la dupliquer. */
function courbeSortie(): string {
  return getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "ease-out";
}

/**
 * Au lâcher, la barre glisse de l'endroit où on l'a lâchée jusqu'à sa place finale
 * (jour arrondi, ou position d'origine si le déplacement est refusé), en 200ms.
 * Technique FLIP : on mesure l'écart après la mise à jour, puis on anime cet écart jusqu'à zéro.
 * Rien si l'utilisateur réduit les animations.
 */
function useGlissementAuDepot(
  ref: React.RefObject<HTMLButtonElement | null>,
  enDeplacement: boolean,
  decalageX: number,
  gauche: number,
) {
  // Position visible au rendu précédent (position dans la ligne + décalage du glisser), et état du glisser.
  const precedent = useRef<{ x: number; enDeplacement: boolean } | null>(null);
  const animation = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const x = el.offsetLeft + decalageX;
    const avant = precedent.current;
    precedent.current = { x, enDeplacement };

    if (enDeplacement) {
      animation.current?.cancel();
      return;
    }
    if (!avant?.enDeplacement) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ecart = avant.x - x;
    if (Math.abs(ecart) < 1) return;
    animation.current = el.animate([{ translate: `${ecart}px 0` }, { translate: "0 0" }], {
      duration: 200,
      easing: courbeSortie(),
    });
  }, [ref, enDeplacement, decalageX, gauche]);
}
