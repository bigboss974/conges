import type { Periode } from "@/types";
import { joursDuMois, NOMS_MOIS, type JourPlanning } from "./planning";
import { moisDeReference } from "./reference";

// Calculs du tableau de bord du chef : absents par jour, semaine et mois, chevauchements.
// Rien n'est stocké : tout est recalculé à partir des périodes (voir docs/ARCHITECTURE.md).

export const SEUIL_PAR_DEFAUT = 4;
export const SEUIL_MIN = 1;
export const SEUIL_MAX = 99;

export const VUES = ["jour", "semaine", "mois"] as const;
export type Vue = (typeof VUES)[number];

/** Tous les jours d'une période de référence, du 1er mai au 30 avril. */
export function joursDeLaReference(annee: number): JourPlanning[] {
  return moisDeReference(annee).flatMap((m) => joursDuMois(m.annee, m.mois));
}

/** Pour chaque jour, les employés absents. Le dimanche n'est jamais compté. */
export function absentsDetailParJour(
  periodes: Pick<Periode, "employe_id" | "date_debut" | "date_fin">[],
  jours: JourPlanning[],
): Record<string, string[]> {
  const detail: Record<string, string[]> = {};
  for (const j of jours) {
    detail[j.iso] = j.estDimanche
      ? []
      : periodes.filter((p) => p.date_debut <= j.iso && p.date_fin >= j.iso).map((p) => p.employe_id);
  }
  return detail;
}

/** Synthèse d'un groupe de jours (une plage, une semaine, un mois). */
export type Synthese = {
  cle: string;
  libelle: string;
  debut: string;
  fin: string;
  /** Plus grand nombre d'absents sur un même jour du groupe. */
  maxAbsents: number;
  joursEnAlerte: number;
  /** Employés absents au moins un jour du groupe. */
  employes: string[];
};

function synthetiser(
  cle: string,
  libelle: string,
  jours: JourPlanning[],
  detail: Record<string, string[]>,
  seuil: number,
): Synthese {
  const employes = new Set<string>();
  let maxAbsents = 0;
  let joursEnAlerte = 0;
  for (const j of jours) {
    const absents = detail[j.iso] ?? [];
    absents.forEach((id) => employes.add(id));
    maxAbsents = Math.max(maxAbsents, absents.length);
    if (!j.estDimanche && absents.length >= seuil) joursEnAlerte++;
  }
  return {
    cle,
    libelle,
    debut: jours[0]?.iso ?? "",
    fin: jours[jours.length - 1]?.iso ?? "",
    maxAbsents,
    joursEnAlerte,
    employes: [...employes],
  };
}

/**
 * Chevauchements : suites de jours où le seuil est atteint.
 * Un dimanche ne coupe pas une plage (il n'est pas compté), un jour ouvrable sous le seuil la termine.
 */
export function plagesEnAlerte(
  jours: JourPlanning[],
  detail: Record<string, string[]>,
  seuil: number,
): Synthese[] {
  const plages: JourPlanning[][] = [];
  let courante: JourPlanning[] = [];
  for (const j of jours) {
    if (j.estDimanche) continue;
    if ((detail[j.iso]?.length ?? 0) >= seuil) {
      courante.push(j);
    } else if (courante.length > 0) {
      plages.push(courante);
      courante = [];
    }
  }
  if (courante.length > 0) plages.push(courante);
  return plages.map((p, i) => synthetiser(`plage-${i}`, "", p, detail, seuil));
}

/** Numéro de semaine ISO (la semaine commence le lundi). */
export function numeroSemaine(iso: string): number {
  const d = new Date(`${iso}T00:00:00Z`);
  const jour = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - jour);
  const debutAnnee = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - debutAnnee.getTime()) / 86400000 + 1) / 7);
}

function grouper(jours: JourPlanning[], cle: (j: JourPlanning) => string): Map<string, JourPlanning[]> {
  const groupes = new Map<string, JourPlanning[]>();
  for (const j of jours) {
    const k = cle(j);
    groupes.set(k, [...(groupes.get(k) ?? []), j]);
  }
  return groupes;
}

/** Synthèse par semaine (lundi au dimanche, limitée à la période de référence affichée). */
export function syntheseParSemaine(jours: JourPlanning[], detail: Record<string, string[]>, seuil: number) {
  // Clé : date du lundi de la semaine, pour séparer la semaine 1 de janvier et celle de fin décembre.
  const groupes = grouper(jours, (j) => {
    const d = new Date(`${j.iso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  });
  return [...groupes.entries()].map(([lundi, js]) =>
    synthetiser(lundi, `Semaine ${numeroSemaine(lundi)}`, js, detail, seuil),
  );
}

/** Synthèse par mois. */
export function syntheseParMois(jours: JourPlanning[], detail: Record<string, string[]>, seuil: number) {
  const groupes = grouper(jours, (j) => j.iso.slice(0, 7));
  return [...groupes.entries()].map(([mois, js]) =>
    synthetiser(mois, `${NOMS_MOIS[Number(mois.slice(5, 7)) - 1]} ${mois.slice(0, 4)}`, js, detail, seuil),
  );
}

/** Synthèse par jour : seulement les jours où au moins un employé est absent. */
export function syntheseParJour(jours: JourPlanning[], detail: Record<string, string[]>, seuil: number) {
  return jours
    .filter((j) => (detail[j.iso]?.length ?? 0) > 0)
    .map((j) => synthetiser(j.iso, "", [j], detail, seuil));
}

/** Le jour le plus chargé de la période (le premier en cas d'égalité). */
export function picAbsents(jours: JourPlanning[], detail: Record<string, string[]>) {
  let pic: { iso: string; nb: number } | null = null;
  for (const j of jours) {
    const nb = detail[j.iso]?.length ?? 0;
    if (nb > 0 && (!pic || nb > pic.nb)) pic = { iso: j.iso, nb };
  }
  return pic;
}

/** Valide le seuil saisi par le chef : nombre entier entre SEUIL_MIN et SEUIL_MAX. */
export function validerSeuil(brut: unknown): { ok: true; seuil: number } | { ok: false; message: string } {
  const texte = String(brut ?? "").trim();
  const seuil = Number(texte);
  if (texte === "" || !Number.isInteger(seuil) || seuil < SEUIL_MIN || seuil > SEUIL_MAX) {
    return { ok: false, message: `Indiquez un nombre entier entre ${SEUIL_MIN} et ${SEUIL_MAX}.` };
  }
  return { ok: true, seuil };
}
