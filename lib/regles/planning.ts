import type { Periode } from "@/types";

// Calculs du planning du chef. Dates manipulées en texte AAAA-MM-JJ, calculs en UTC
// pour éviter tout décalage de fuseau horaire.

export const NOMS_MOIS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
] as const;

export const NOMS_MOIS_COURTS = [
  "Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin",
  "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc.",
] as const;

const INITIALES_JOURS = ["D", "L", "M", "M", "J", "V", "S"] as const;

export type JourPlanning = {
  iso: string;
  numero: number;
  initiale: string;
  estDimanche: boolean;
};

function versIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** La date du jour au format AAAA-MM-JJ, selon l'heure locale. */
export function isoDuJour(d: Date = new Date()): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const jj = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${jj}`;
}

/** Les jours d'un mois (mois de 1 à 12). */
export function joursDuMois(annee: number, mois: number): JourPlanning[] {
  const nb = new Date(Date.UTC(annee, mois, 0)).getUTCDate();
  return Array.from({ length: nb }, (_, i) => {
    const d = new Date(Date.UTC(annee, mois - 1, i + 1));
    return {
      iso: versIso(d),
      numero: i + 1,
      initiale: INITIALES_JOURS[d.getUTCDay()],
      estDimanche: d.getUTCDay() === 0,
    };
  });
}

/** Ajoute (ou retire) un nombre de jours à une date AAAA-MM-JJ. */
export function ajouterJours(iso: string, nb: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + nb);
  return versIso(d);
}

/** Décale une période de nb jours en gardant sa durée. */
export function decalerPeriode(p: Pick<Periode, "date_debut" | "date_fin">, nb: number) {
  return { date_debut: ajouterJours(p.date_debut, nb), date_fin: ajouterJours(p.date_fin, nb) };
}

/** Vrai si la période touche au moins un jour du mois affiché. */
export function chevaucheMois(p: Pick<Periode, "date_debut" | "date_fin">, jours: JourPlanning[]): boolean {
  if (jours.length === 0) return false;
  return p.date_debut <= jours[jours.length - 1].iso && p.date_fin >= jours[0].iso;
}

/**
 * Nombre d'employés absents chaque jour. Le dimanche n'est pas compté (jours ouvrables, voir PRD).
 * Un employé n'a jamais deux périodes le même jour (contrainte en base) : chaque période compte pour 1.
 */
export function absentsParJour(periodes: Pick<Periode, "date_debut" | "date_fin">[], jours: JourPlanning[]) {
  const compte: Record<string, number> = {};
  for (const j of jours) {
    compte[j.iso] = j.estDimanche
      ? 0
      : periodes.filter((p) => p.date_debut <= j.iso && p.date_fin >= j.iso).length;
  }
  return compte;
}

/** Un jour est en alerte quand le nombre d'absents atteint le seuil du prévisionnel. */
export function estEnAlerte(nbAbsents: number, seuil: number): boolean {
  return nbAbsents >= seuil;
}
