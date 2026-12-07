"use server";

import { revalidatePath } from "next/cache";
import { validerPeriode } from "@/lib/regles/periodes";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import { estAnneeValide, libelleReference } from "@/lib/regles/reference";
import type { EtatAction, StatutPrevisionnel } from "@/types";
import { aDroitsChef } from "@/lib/regles/employes";

// Actions du chef. Le chef peut modifier toutes les périodes, même prévisionnel validé
// (voir PRD, fonctionnalité 8). Le RLS le vérifie aussi en base.

async function exigerChef() {
  const profil = await getProfilCourant();
  return aDroitsChef(profil.role) ? profil : null;
}

function messageErreurBase(code: string | undefined): string {
  switch (code) {
    case "23P01":
      return "Cet employé a déjà une autre période sur ces dates.";
    case "23514":
      return "Les dates ne sont pas valides (une période reste entre le 1er mai et le 30 avril).";
    case "42501":
      return "Action non autorisée.";
    default:
      return "L'enregistrement a échoué. Réessayez dans un instant.";
  }
}

async function enregistrer(id: string, saisie: { date_debut: string; date_fin: string; type?: string }) {
  const supabase = await creerClientSupabase();
  const { data, error } = await supabase.from("periodes").update(saisie).eq("id", id).select("id");
  if (error) return { ok: false, message: messageErreurBase(error.code) };
  if (!data?.length) return { ok: false, message: "Période introuvable." };
  revalidatePath("/planning");
  revalidatePath("/mes-conges");
  return { ok: true, message: null };
}

/** Glisser-déposer : nouvelles dates, même durée, même type. */
export async function deplacerPeriode(
  id: string,
  dateDebut: string,
  dateFin: string,
  type: string,
  annee: number,
): Promise<EtatAction> {
  if (!(await exigerChef())) return { ok: false, message: "Action réservée au chef de service." };
  if (!estAnneeValide(annee)) return { ok: false, message: "Période de référence invalide." };

  const resultat = validerPeriode({ date_debut: dateDebut, date_fin: dateFin, type }, annee);
  if (!resultat.ok) {
    const premiere = Object.values(resultat.etat.erreurs ?? {})[0];
    return { ok: false, message: premiere ?? "Déplacement impossible." };
  }
  const { date_debut, date_fin } = resultat.saisie;
  return enregistrer(id, { date_debut, date_fin });
}

/** Formulaire de modification : dates et type. */
export async function modifierPeriodeChef(_etat: EtatAction, formData: FormData): Promise<EtatAction> {
  if (!(await exigerChef())) return { ok: false, message: "Action réservée au chef de service." };

  const id = String(formData.get("id") ?? "");
  const annee = Number(formData.get("annee"));
  const valeurs = {
    date_debut: String(formData.get("date_debut") ?? ""),
    date_fin: String(formData.get("date_fin") ?? ""),
    type: String(formData.get("type") ?? ""),
  };
  if (!id || !estAnneeValide(annee)) return { ok: false, message: "Période introuvable.", valeurs };

  const resultat = validerPeriode(valeurs, annee);
  if (!resultat.ok) return { ...resultat.etat, valeurs };

  const r = await enregistrer(id, resultat.saisie);
  return r.ok ? { ok: true, message: "Période modifiée." } : { ...r, valeurs };
}

/** Valide (verrouille pour les employés) ou rouvre le prévisionnel d'une période de référence. */
export async function changerStatutPrevisionnel(
  _etat: EtatAction,
  formData: FormData,
): Promise<EtatAction> {
  if (!(await exigerChef())) return { ok: false, message: "Action réservée au chef de service." };

  const annee = Number(formData.get("annee"));
  const statut = String(formData.get("statut")) as StatutPrevisionnel;
  if (!estAnneeValide(annee) || !["ouvert", "valide"].includes(statut)) {
    return { ok: false, message: "Demande invalide." };
  }

  const supabase = await creerClientSupabase();
  const { error } = await supabase
    .from("previsionnels")
    .upsert(
      { annee, statut, valide_le: statut === "valide" ? new Date().toISOString() : null },
      { onConflict: "annee" },
    );

  if (error) return { ok: false, message: "Le changement n'a pas pu être enregistré." };

  revalidatePath("/planning");
  revalidatePath("/mes-conges");
  return {
    ok: true,
    message: statut === "valide" ? `Prévisionnel ${libelleReference(annee)} validé.` : `Prévisionnel ${libelleReference(annee)} rouvert.`,
  };
}
