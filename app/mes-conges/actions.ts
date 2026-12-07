"use server";

import { revalidatePath } from "next/cache";
import { validerPeriode } from "@/lib/regles/periodes";
import { estAnneeValide } from "@/lib/regles/reference";
import { getProfilCourant } from "@/lib/supabase/session";
import { creerClientSupabase } from "@/lib/supabase/server";
import type { EtatAction } from "@/types";
import { aDroitsChef } from "@/lib/regles/employes";

// Chaque action revérifie l'utilisateur côté serveur. La base applique aussi le RLS
// (une période ne se modifie que si le prévisionnel de la période de référence est ouvert).

function lireSaisie(formData: FormData) {
  return {
    date_debut: String(formData.get("date_debut") ?? ""),
    date_fin: String(formData.get("date_fin") ?? ""),
    type: String(formData.get("type") ?? ""),
  };
}

function lireAnnee(formData: FormData): number | null {
  const annee = Number(formData.get("annee"));
  return estAnneeValide(annee) ? annee : null;
}

/** Traduit une erreur de la base en message compréhensible. */
function messageErreurBase(code: string | undefined): string {
  switch (code) {
    case "23P01":
      return "Cette période chevauche une autre de vos périodes.";
    case "42501":
      return "Cette période n'est plus modifiable (période fermée ou prévisionnel validé).";
    case "23514":
      return "Les dates saisies ne sont pas valides.";
    default:
      return "L'enregistrement a échoué. Réessayez dans un instant.";
  }
}

/**
 * Vérifie que la période de référence accepte les changements : ouverte par le chef
 * (sauf pour le chef lui-même) et prévisionnel non validé. Renvoie le message de refus, ou null.
 */
async function refusVerrouillage(annee: number, estChef: boolean): Promise<string | null> {
  const supabase = await creerClientSupabase();
  const { data } = await supabase
    .from("previsionnels")
    .select("statut, ouverte")
    .eq("annee", annee)
    .maybeSingle();
  if (!estChef && !data?.ouverte) return MESSAGE_FERMEE;
  if (data?.statut === "valide") return MESSAGE_VERROUILLE;
  return null;
}

const MESSAGE_VERROUILLE =
  "Le prévisionnel de cette période est validé : vos périodes ne sont plus modifiables.";
const MESSAGE_FERMEE = "Cette période de référence n'est pas ouverte à la saisie.";

export async function creerPeriode(_etat: EtatAction, formData: FormData): Promise<EtatAction> {
  const profil = await getProfilCourant();
  const valeurs = lireSaisie(formData);
  const annee = lireAnnee(formData);
  if (!annee) return { ok: false, message: "Période de référence invalide.", valeurs };

  const resultat = validerPeriode(valeurs, annee);
  if (!resultat.ok) return { ...resultat.etat, valeurs };

  const refus = await refusVerrouillage(annee, aDroitsChef(profil.role));
  if (refus) return { ok: false, message: refus, valeurs };

  const supabase = await creerClientSupabase();
  const { error } = await supabase
    .from("periodes")
    .insert({ ...resultat.saisie, employe_id: profil.id });

  if (error) return { ok: false, message: messageErreurBase(error.code), valeurs };

  revalidatePath("/mes-conges");
  return { ok: true, message: "Période enregistrée." };
}

export async function modifierPeriode(_etat: EtatAction, formData: FormData): Promise<EtatAction> {
  const profil = await getProfilCourant();
  const id = String(formData.get("id") ?? "");
  const valeurs = lireSaisie(formData);
  const annee = lireAnnee(formData);
  if (!id || !annee) return { ok: false, message: "Période introuvable.", valeurs };

  const resultat = validerPeriode(valeurs, annee);
  if (!resultat.ok) return { ...resultat.etat, valeurs };

  const refus = await refusVerrouillage(annee, aDroitsChef(profil.role));
  if (refus) return { ok: false, message: refus, valeurs };

  const supabase = await creerClientSupabase();
  const { data, error } = await supabase
    .from("periodes")
    .update(resultat.saisie)
    .eq("id", id)
    .eq("employe_id", profil.id)
    .select("id");

  if (error) return { ok: false, message: messageErreurBase(error.code), valeurs };
  if (!data?.length) return { ok: false, message: "Période introuvable ou verrouillée.", valeurs };

  revalidatePath("/mes-conges");
  return { ok: true, message: "Période modifiée." };
}

export async function supprimerPeriode(_etat: EtatAction, formData: FormData): Promise<EtatAction> {
  const profil = await getProfilCourant();
  const id = String(formData.get("id") ?? "");
  const annee = lireAnnee(formData);
  if (!id || !annee) return { ok: false, message: "Période introuvable." };

  const refus = await refusVerrouillage(annee, aDroitsChef(profil.role));
  if (refus) return { ok: false, message: refus };

  const supabase = await creerClientSupabase();
  const { data, error } = await supabase
    .from("periodes")
    .delete()
    .eq("id", id)
    .eq("employe_id", profil.id)
    .select("id");

  if (error) return { ok: false, message: messageErreurBase(error.code) };
  if (!data?.length) return { ok: false, message: "Période introuvable ou verrouillée." };

  revalidatePath("/mes-conges");
  return { ok: true, message: "Période supprimée." };
}
