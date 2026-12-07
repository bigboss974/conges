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
 * Périodes de référence ouvertes dans l'application (onglets, saisie, planning, tableau de bord).
 * Pour l'instant, seule « 2027-2028 » (1er mai 2027 – 30 avril 2028) est proposée.
 * Pour en ouvrir une autre, ajoutez ou changez son année de début ici.
 */
export const PERIODES_OUVERTES: readonly number[] = [2027];

/** Vrai si la période de référence est ouverte à la saisie. */
export function estPeriodeOuverte(annee: number): boolean {
  return PERIODES_OUVERTES.includes(annee);
}

/** Périodes proposées dans les onglets. */
export function referencesProposees(): number[] {
  return [...PERIODES_OUVERTES];
}

/** Lit l'année demandée dans l'adresse et retombe sur la première période proposée si elle ne l'est pas. */
export function choisirReference(brut: unknown, proposees: number[]): number {
  const demandee = Number(brut);
  return proposees.includes(demandee) ? demandee : proposees[0];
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
