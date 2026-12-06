"use server";

import { revalidatePath } from "next/cache";
import { validerSeuil } from "@/lib/regles/tableau";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";

export type EtatSeuil = { ok: boolean; message: string | null; valeur?: string };

/** Change le seuil d'alerte du prévisionnel d'une année. Réservé au chef (vérifié aussi par le RLS). */
export async function modifierSeuil(_etat: EtatSeuil, formData: FormData): Promise<EtatSeuil> {
  const profil = await getProfilCourant();
  if (profil.role !== "chef") return { ok: false, message: "Action réservée au chef de service." };

  const annee = Number(formData.get("annee"));
  const valeur = String(formData.get("seuil") ?? "");
  if (!Number.isInteger(annee)) return { ok: false, message: "Demande invalide.", valeur };

  const resultat = validerSeuil(valeur);
  if (!resultat.ok) return { ok: false, message: resultat.message, valeur };

  const supabase = await creerClientSupabase();
  // Si le prévisionnel n'existe pas encore, il est créé « ouvert » (valeur par défaut en base).
  const { error } = await supabase
    .from("previsionnels")
    .upsert({ annee, seuil_alerte: resultat.seuil }, { onConflict: "annee" });

  if (error) return { ok: false, message: "Le seuil n'a pas pu être enregistré. Réessayez dans un instant.", valeur };

  revalidatePath("/tableau-de-bord");
  revalidatePath("/planning");
  return { ok: true, message: `Seuil enregistré : alerte à partir de ${resultat.seuil} absents.` };
}
