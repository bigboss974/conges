"use server";

import { revalidatePath } from "next/cache";
import { estAnneeValide, libelleReference } from "@/lib/regles/reference";
import { validerSeuil } from "@/lib/regles/tableau";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import { aDroitsChef } from "@/lib/regles/employes";

export type EtatSeuil = { ok: boolean; message: string | null; valeur?: string };

/** Change le seuil d'alerte du prévisionnel d'une période de référence. Réservé au chef (vérifié aussi par le RLS). */
export async function modifierSeuil(_etat: EtatSeuil, formData: FormData): Promise<EtatSeuil> {
  const profil = await getProfilCourant();
  if (!aDroitsChef(profil.role)) return { ok: false, message: "Action réservée au chef de service." };

  const annee = Number(formData.get("annee"));
  const valeur = String(formData.get("seuil") ?? "");
  if (!estAnneeValide(annee)) return { ok: false, message: "Demande invalide.", valeur };

  const resultat = validerSeuil(valeur);
  if (!resultat.ok) return { ok: false, message: resultat.message, valeur };

  const supabase = await creerClientSupabase();
  // Si le prévisionnel n'existe pas encore, il est créé avec les valeurs par défaut (statut ouvert, période fermée).
  const { error } = await supabase
    .from("previsionnels")
    .upsert({ annee, seuil_alerte: resultat.seuil }, { onConflict: "annee" });

  if (error) return { ok: false, message: "Le seuil n'a pas pu être enregistré. Réessayez dans un instant.", valeur };

  revalidatePath("/tableau-de-bord");
  revalidatePath("/planning");
  return { ok: true, message: `Seuil enregistré : alerte à partir de ${resultat.seuil} absents.` };
}

export type EtatPeriodesOuvertes = { ok: boolean; message: string | null };

/**
 * Enregistre les périodes de référence ouvertes aux employés. Réservé au chef (vérifié aussi par le RLS).
 * Le formulaire envoie toutes les périodes affichées (« candidate ») et celles cochées (« ouverte »).
 */
export async function enregistrerPeriodesOuvertes(
  _etat: EtatPeriodesOuvertes,
  formData: FormData,
): Promise<EtatPeriodesOuvertes> {
  const profil = await getProfilCourant();
  if (!aDroitsChef(profil.role)) return { ok: false, message: "Action réservée au chef de service." };

  const candidates = formData.getAll("candidate").map(Number);
  const cochees = new Set(formData.getAll("ouverte").map(Number));
  if (candidates.length === 0 || !candidates.every(estAnneeValide) || ![...cochees].every((a) => candidates.includes(a))) {
    return { ok: false, message: "Demande invalide." };
  }

  const supabase = await creerClientSupabase();
  // Un prévisionnel absent est créé avec les valeurs par défaut (statut ouvert, seuil 4).
  const { error } = await supabase
    .from("previsionnels")
    .upsert(
      candidates.map((annee) => ({ annee, ouverte: cochees.has(annee) })),
      { onConflict: "annee" },
    );

  if (error) return { ok: false, message: "Les périodes n'ont pas pu être enregistrées. Réessayez dans un instant." };

  revalidatePath("/tableau-de-bord");
  revalidatePath("/planning");
  revalidatePath("/mes-conges");
  revalidatePath("/aide");
  const ouvertes = candidates.filter((a) => cochees.has(a)).map(libelleReference);
  return {
    ok: true,
    message:
      ouvertes.length === 0
        ? "Enregistré : aucune période n'est ouverte aux employés."
        : `Enregistré : ${ouvertes.join(", ")} ${ouvertes.length > 1 ? "sont ouvertes" : "est ouverte"} aux employés.`,
  };
}
