"use client";

import { MousePointerClick } from "lucide-react";
import { useState } from "react";
import { GrillePlanning, type LignePlanning } from "@/components/calendrier/GrillePlanning";
import { classesPanneau } from "@/components/ui/styles";
import type { JourPlanning } from "@/lib/regles/planning";
import type { Periode } from "@/types";
import { deplacerPeriode } from "./actions";
import { EditeurPeriode } from "./EditeurPeriode";

type Props = {
  annee: number;
  jours: JourPlanning[];
  lignes: LignePlanning[];
  periodes: Periode[];
  seuil: number;
  /** Date du jour (AAAA-MM-JJ), repérée dans la grille. */
  aujourdhui: string;
  enTete: React.ReactNode;
};

/** Grille + panneau de modification : partagent la période sélectionnée. */
export function PlanningInteractif({ annee, jours, lignes, periodes, seuil, aujourdhui, enTete }: Props) {
  const [selectionId, setSelectionId] = useState<string | null>(null);
  const selection = periodes.find((p) => p.id === selectionId) ?? null;
  const nomSelection = lignes.find((l) => l.id === selection?.employe_id)?.nom ?? "";

  return (
    <div className="grid grid-cols-[1fr_320px] gap-4">
      <section className={`${classesPanneau} min-w-0`} aria-label="Planning du mois">
        {enTete}
        <GrillePlanning
          annee={annee}
          jours={jours}
          lignes={lignes}
          periodes={periodes}
          seuil={seuil}
          aujourdhui={aujourdhui}
          selectionId={selectionId}
          onSelection={setSelectionId}
          deplacer={deplacerPeriode}
        />
      </section>

      <section className={`${classesPanneau} self-start`} aria-labelledby="titre-edition">
        <h2 id="titre-edition" className="mb-4 text-xl font-bold">
          Modifier une période
        </h2>
        {selection ? (
          <EditeurPeriode
            key={`${selection.id}-${selection.modifie_le}`}
            periode={selection}
            nomEmploye={nomSelection}
            onFermer={() => setSelectionId(null)}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-ds border border-dashed border-bordure px-4 py-8 text-center text-sm text-texte-doux">
            <MousePointerClick size={20} aria-hidden className="text-primaire" />
            Cliquez sur une barre du planning pour modifier ses dates ou son type.
          </div>
        )}
      </section>
    </div>
  );
}
