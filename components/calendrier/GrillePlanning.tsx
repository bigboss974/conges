"use client";

import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
} from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { formaterDate } from "@/lib/regles/periodes";
import { estDansReference, libelleReferenceLong } from "@/lib/regles/reference";
import {
  absentsParJour,
  chevaucheMois,
  decalerPeriode,
  estEnAlerte,
  type JourPlanning,
} from "@/lib/regles/planning";
import type { EtatAction, Periode } from "@/types";
import { BarrePeriode } from "./BarrePeriode";

export type LignePlanning = { id: string; nom: string; actif: boolean };

type Props = {
  annee: number;
  jours: JourPlanning[];
  lignes: LignePlanning[];
  periodes: Periode[];
  seuil: number;
  aujourdhui: string;
  selectionId: string | null;
  onSelection: (id: string | null) => void;
  deplacer: (id: string, debut: string, fin: string, type: string, annee: number) => Promise<EtatAction>;
};

type Dates = { date_debut: string; date_fin: string };

export function GrillePlanning({
  annee,
  jours,
  lignes,
  periodes,
  seuil,
  aujourdhui,
  selectionId,
  onSelection,
  deplacer,
}: Props) {
  const nbJours = jours.length;
  const pisteRef = useRef<HTMLDivElement>(null);
  // Déplacements en cours d'enregistrement, affichés immédiatement par-dessus les données du serveur.
  const [enAttente, setEnAttente] = useState<Record<string, Dates>>({});
  const [apercu, setApercu] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [, startTransition] = useTransition();
  // Évite qu'un relâchement après un glisser soit pris pour un clic.
  const vientDeGlisser = useRef(false);

  const capteurs = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const effectives = periodes.map((p) => (enAttente[p.id] ? { ...p, ...enAttente[p.id] } : p));
  const absents = absentsParJour(effectives, jours);
  const nomParId = Object.fromEntries(lignes.map((l) => [l.id, l.nom]));

  function joursDeplaces(deltaX: number): number {
    const largeur = pisteRef.current?.getBoundingClientRect().width ?? 0;
    return largeur > 0 ? Math.round(deltaX / (largeur / nbJours)) : 0;
  }

  function surMouvement(e: DragMoveEvent) {
    const p = e.active.data.current?.periode as Periode | undefined;
    const nb = joursDeplaces(e.delta.x);
    if (!p || nb === 0) return setApercu(null);
    const d = decalerPeriode(p, nb);
    setApercu(`${nomParId[p.employe_id] ?? ""} : du ${formaterDate(d.date_debut)} au ${formaterDate(d.date_fin)}`);
  }

  function surDepot(e: DragEndEvent) {
    setApercu(null);
    setTimeout(() => (vientDeGlisser.current = false), 0);
    const p = e.active.data.current?.periode as Periode | undefined;
    const nb = joursDeplaces(e.delta.x);
    if (!p || nb === 0) return;

    const nouvelles = decalerPeriode(enAttente[p.id] ?? p, nb);
    if (!estDansReference(nouvelles.date_debut, annee) || !estDansReference(nouvelles.date_fin, annee)) {
      setMessage({ ok: false, texte: `Une période doit rester ${libelleReferenceLong(annee)}.` });
      return;
    }

    setEnAttente((prec) => ({ ...prec, [p.id]: nouvelles }));
    setMessage(null);
    startTransition(async () => {
      const r = await deplacer(p.id, nouvelles.date_debut, nouvelles.date_fin, p.type, annee);
      setEnAttente((prec) => {
        const suite = { ...prec };
        delete suite[p.id];
        return suite;
      });
      setMessage(
        r.ok
          ? {
              ok: true,
              texte: `Période de ${nomParId[p.employe_id] ?? "l'employé"} déplacée du ${formaterDate(
                nouvelles.date_debut,
              )} au ${formaterDate(nouvelles.date_fin)}.`,
            }
          : { ok: false, texte: r.message ?? "Déplacement impossible." },
      );
    });
  }

  const colonnes = { gridTemplateColumns: `repeat(${nbJours}, minmax(0, 1fr))` };
  const premier = jours[0]?.iso ?? "";
  const dernier = jours[nbJours - 1]?.iso ?? "";

  return (
    <div>
      <DndContext
        sensors={capteurs}
        modifiers={[restrictToHorizontalAxis]}
        onDragStart={() => (vientDeGlisser.current = true)}
        onDragMove={surMouvement}
        onDragEnd={surDepot}
        onDragCancel={() => {
          setApercu(null);
          vientDeGlisser.current = false;
        }}
      >
        <div className="grid grid-cols-[160px_1fr] text-xs">
          {/* En-tête des jours */}
          <div className="flex items-end border-b border-bordure pb-2 pl-2 font-medium text-texte-doux">Employé</div>
          <div className="grid border-b border-bordure" style={colonnes}>
            {jours.map((j) => {
              const estAujourdhui = j.iso === aujourdhui;
              return (
                <div
                  key={j.iso}
                  className={`flex h-12 flex-col items-center justify-center gap-0.5 leading-tight text-texte-doux ${
                    j.estDimanche ? "bg-fond" : ""
                  }`}
                  title={estAujourdhui ? "Aujourd'hui" : undefined}
                >
                  {j.initiale}
                  <b
                    className={`flex h-5 min-w-5 items-center justify-center rounded-full px-0.5 font-medium ${
                      estAujourdhui ? "bg-primaire text-white" : "text-texte"
                    }`}
                  >
                    {j.numero}
                    {estAujourdhui && <span className="sr-only"> (aujourd&apos;hui)</span>}
                  </b>
                </div>
              );
            })}
          </div>

          {/* Une ligne par employé */}
          {lignes.map((l, index) => (
            <Ligne key={l.id} ligne={l}>
              <div ref={index === 0 ? pisteRef : undefined} className="relative h-8 border-b border-bordure">
                <div className="absolute inset-0 grid" style={colonnes} aria-hidden>
                  {jours.map((j) => (
                    <div
                      key={j.iso}
                      className={
                        j.estDimanche ? "bg-fond" : estEnAlerte(absents[j.iso], seuil) ? "bg-erreur-fond" : ""
                      }
                    />
                  ))}
                </div>
                {effectives
                  .filter((p) => p.employe_id === l.id && chevaucheMois(p, jours))
                  .map((p) => (
                    <BarrePeriode
                      key={p.id}
                      periode={p}
                      nomEmploye={l.nom}
                      debutIndex={jours.findIndex((j) => j.iso === p.date_debut)}
                      finIndex={p.date_fin > dernier ? nbJours - 1 : jours.findIndex((j) => j.iso === p.date_fin)}
                      nbJours={nbJours}
                      coupeAvant={p.date_debut < premier}
                      coupeApres={p.date_fin > dernier}
                      enAttente={Boolean(enAttente[p.id])}
                      selectionnee={selectionId === p.id}
                      onSelection={() => {
                        if (!vientDeGlisser.current) onSelection(selectionId === p.id ? null : p.id);
                      }}
                    />
                  ))}
              </div>
            </Ligne>
          ))}

          {/* Nombre d'absents par jour */}
          <div className="flex h-8 items-center bg-fond pl-2 font-bold">Absents</div>
          <div className="grid bg-fond" style={colonnes}>
            {jours.map((j) => {
              const nb = absents[j.iso];
              const alerte = !j.estDimanche && estEnAlerte(nb, seuil);
              return (
                <div
                  key={j.iso}
                  className={`flex h-8 items-center justify-center font-bold ${
                    j.estDimanche ? "bg-fond" : alerte
                        ? "bg-erreur-fond text-texte shadow-[inset_0_0_0_2px_var(--color-erreur)]"
                        : "text-texte-doux"
                  }`}
                  title={j.estDimanche ? "Dimanche : non compté" : `${nb} absent${nb > 1 ? "s" : ""}`}
                >
                  {j.estDimanche || nb === 0 ? "" : nb}
                </div>
              );
            })}
          </div>
        </div>
      </DndContext>

      <div className="mt-4 min-h-6 text-sm" aria-live="polite">
        {apercu ? (
          <span className="font-medium">Nouvelles dates : {apercu}</span>
        ) : message ? (
          <span className="inline-flex items-center gap-2">
            {message.ok ? (
              <CircleCheck size={16} aria-hidden className="text-succes" />
            ) : (
              <CircleAlert size={16} aria-hidden className="text-erreur" />
            )}
            {message.texte}
          </span>
        ) : (
          <span className="text-texte-doux">
            Glissez une barre pour déplacer une période. Cliquez dessus pour modifier ses dates ou son type.
          </span>
        )}
      </div>
    </div>
  );
}

function Ligne({ ligne, children }: { ligne: LignePlanning; children: React.ReactNode }) {
  return (
    <>
      <div
        className={`flex h-8 items-center truncate border-b border-bordure pl-2 text-sm font-medium ${
          ligne.actif ? "" : "text-texte-doux"
        }`}
        title={ligne.nom}
      >
        {ligne.nom}
        {!ligne.actif && <span className="ml-1 text-xs font-normal">(désactivé)</span>}
      </div>
      {children}
    </>
  );
}
