"use client";

import { useDraggable } from "@dnd-kit/core";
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

  return (
    <button
      ref={setNodeRef}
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
        isDragging ? "z-20 cursor-grabbing opacity-90 shadow-lg" : "cursor-grab transition-shadow hover:shadow-md",
        props.enAttente ? "opacity-60" : "",
        props.selectionnee ? "ring-[3px] ring-accent" : "",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-secondaire",
      ].join(" ")}
    >
      {periode.type}
    </button>
  );
}
