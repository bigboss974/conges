// Période de référence des congés : du 1er mai d'une année au 30 avril de l'année suivante.
// Elle est identifiée par l'année où elle commence : la période « 2026-2027 » a pour annee 2026
// (colonne `annee` des tables periodes et previsionnels). La base applique la même règle
// (voir supabase/migrations/).

/** Mois où commence la période de référence (mai). */
export const MOIS_DEBUT_REFERENCE = 5;

/** Année de référence d'une date AAAA-MM-JJ : de janvier à avril, la période a commencé l'année d'avant. */
export function anneeDeReference(iso: string): number {
  const annee = Number(iso.slice(0, 4));
  const mois = Number(iso.slice(5, 7));
  return mois >= MOIS_DEBUT_REFERENCE ? annee : annee - 1;
}

/** Période de référence en cours, selon la date du jour (heure locale). */
export function referenceCourante(d: Date = new Date()): number {
  return d.getMonth() + 1 >= MOIS_DEBUT_REFERENCE ? d.getFullYear() : d.getFullYear() - 1;
}

/**
 * Périodes que le chef peut ouvrir ou consulter : la précédente, celle en cours et les deux suivantes.
 * Les périodes ouvertes sont choisies par le chef (colonne previsionnels.ouverte).
 */
export function periodesCandidates(d: Date = new Date()): number[] {
  const courante = referenceCourante(d);
  return [courante - 1, courante, courante + 1, courante + 2];
}

/**
 * Périodes proposées dans les onglets, triées.
 * Employé : seulement les périodes ouvertes. Chef : les candidates et toutes les périodes ouvertes.
 */
export function referencesProposees(estChef: boolean, ouvertes: number[], d: Date = new Date()): number[] {
  const liste = estChef ? [...periodesCandidates(d), ...ouvertes] : ouvertes;
  return [...new Set(liste)].sort((a, b) => a - b);
}

/**
 * Lit l'année demandée dans l'adresse. Sinon : la première période ouverte proposée,
 * puis la période en cours, puis la première proposée.
 */
export function choisirReference(
  brut: unknown,
  proposees: number[],
  ouvertes: number[],
  d: Date = new Date(),
): number | null {
  const demandee = Number(brut);
  if (proposees.includes(demandee)) return demandee;
  const ouverte = proposees.find((a) => ouvertes.includes(a));
  if (ouverte !== undefined) return ouverte;
  const courante = referenceCourante(d);
  return proposees.includes(courante) ? courante : (proposees[0] ?? null);
}

/** Vérifie l'année d'une période de référence reçue d'un formulaire. */
export function estAnneeValide(annee: number): boolean {
  return Number.isInteger(annee) && annee >= 2000 && annee <= 2100;
}

/** Premier et dernier jour de la période, au format AAAA-MM-JJ. */
export function bornesReference(annee: number): { debut: string; fin: string } {
  return { debut: `${annee}-05-01`, fin: `${annee + 1}-04-30` };
}

/** Vrai si la date AAAA-MM-JJ appartient à la période de référence. */
export function estDansReference(iso: string, annee: number): boolean {
  const { debut, fin } = bornesReference(annee);
  return iso >= debut && iso <= fin;
}

/** Libellé court, ex. « 2026-2027 ». */
export function libelleReference(annee: number): string {
  return `${annee}-${annee + 1}`;
}

/** Libellé long, ex. « du 1er mai 2026 au 30 avril 2027 ». */
export function libelleReferenceLong(annee: number): string {
  return `du 1er mai ${annee} au 30 avril ${annee + 1}`;
}

/** Les 12 mois de la période dans l'ordre, de mai à avril (mois de 1 à 12). */
export function moisDeReference(annee: number): { annee: number; mois: number }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const mois = ((MOIS_DEBUT_REFERENCE - 1 + i) % 12) + 1;
    return { annee: mois >= MOIS_DEBUT_REFERENCE ? annee : annee + 1, mois };
  });
}
