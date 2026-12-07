import { TYPES_CONGE, type EtatAction, type Periode, type TypeConge } from "@/types";
import { estDansReference, libelleReferenceLong } from "./reference";

const FORMAT_DATE = /^\d{4}-\d{2}-\d{2}$/;

function versDate(iso: string): Date | null {
  if (!FORMAT_DATE.test(iso)) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : d;
}

/** Jour ouvrable : du lundi au samedi, seul le dimanche est exclu (voir PRD). */
function estJourOuvrable(d: Date): boolean {
  return d.getUTCDay() !== 0;
}

/** Nombre de jours ouvrables (lundi au samedi) entre deux dates incluses. */
export function compterJoursOuvrables(debut: string, fin: string): number {
  const d = versDate(debut);
  const f = versDate(fin);
  if (!d || !f || f < d) return 0;
  let total = 0;
  for (const j = new Date(d); j <= f; j.setUTCDate(j.getUTCDate() + 1)) {
    if (estJourOuvrable(j)) total++;
  }
  return total;
}

export type SaisiePeriode = { date_debut: string; date_fin: string; type: TypeConge };

/**
 * Vérifie une saisie de période. Renvoie la saisie propre ou les erreurs à afficher.
 * Les mêmes contraintes sont appliquées par la base (voir supabase/migrations/).
 */
export function validerPeriode(
  brut: { date_debut: unknown; date_fin: unknown; type: unknown },
  annee: number,
): { ok: true; saisie: SaisiePeriode } | { ok: false; etat: EtatAction } {
  const erreurs: NonNullable<EtatAction["erreurs"]> = {};
  const debut = typeof brut.date_debut === "string" ? brut.date_debut : "";
  const fin = typeof brut.date_fin === "string" ? brut.date_fin : "";
  const type = typeof brut.type === "string" ? brut.type : "";

  const d = versDate(debut);
  const f = versDate(fin);
  if (!d) erreurs.date_debut = "Indiquez une date de début valide.";
  if (!f) erreurs.date_fin = "Indiquez une date de fin valide.";
  if (!(TYPES_CONGE as readonly string[]).includes(type)) {
    erreurs.type = "Choisissez un type : CA, CT ou RECUP.";
  }

  if (d && f) {
    if (f < d) {
      erreurs.date_fin = "La date de fin doit être après la date de début.";
    } else if (!estDansReference(debut, annee) || !estDansReference(fin, annee)) {
      erreurs.date_debut = `La période doit être comprise ${libelleReferenceLong(annee)}.`;
    } else if (compterJoursOuvrables(debut, fin) === 0) {
      erreurs.date_debut = "La période ne contient aucun jour ouvrable (un dimanche seul ne compte pas).";
    }
  }

  if (Object.keys(erreurs).length > 0) {
    return { ok: false, etat: { ok: false, message: null, erreurs } };
  }
  return { ok: true, saisie: { date_debut: debut, date_fin: fin, type: type as TypeConge } };
}

/**
 * Un employé peut modifier ses périodes si la période de référence est ouverte par le chef
 * et que son prévisionnel n'est pas encore validé.
 */
export function estModifiableParEmploye(statut: "ouvert" | "valide", ouverte: boolean): boolean {
  return ouverte && statut === "ouvert";
}

/** Total de jours ouvrables par type, pour le récapitulatif de l'employé. */
export function totauxParType(periodes: Periode[]): Record<TypeConge, number> {
  const totaux: Record<TypeConge, number> = { CA: 0, CT: 0, RECUP: 0 };
  for (const p of periodes) totaux[p.type] += compterJoursOuvrables(p.date_debut, p.date_fin);
  return totaux;
}

/** Formate une date ISO en français, ex. « lun. 12 juil. 2027 ». */
export function formaterDate(iso: string): string {
  const d = versDate(iso);
  if (!d) return iso;
  return d.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Formate une date ISO en version courte, ex. « 12 juil. ». */
export function formaterDateCourte(iso: string): string {
  const d = versDate(iso);
  if (!d) return iso;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
}
