"use server";

import { redirect } from "next/navigation";
import { LONGUEUR_MIN_MOT_DE_PASSE } from "@/lib/regles/employes";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";

export type EtatMotDePasse = { message: string | null };

export async function definirMotDePasse(_etat: EtatMotDePasse, formData: FormData): Promise<EtatMotDePasse> {
  await getProfilCourant(); // exige une session ouverte par le lien d'invitation

  const motDePasse = String(formData.get("mot_de_passe") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (motDePasse.length < LONGUEUR_MIN_MOT_DE_PASSE) {
    return { message: `Le mot de passe doit contenir au moins ${LONGUEUR_MIN_MOT_DE_PASSE} caractères.` };
  }
  if (motDePasse !== confirmation) {
    return { message: "Les deux mots de passe ne sont pas identiques." };
  }

  const supabase = await creerClientSupabase();
  const { error } = await supabase.auth.updateUser({ password: motDePasse });

  if (error) {
    if (error.code === "weak_password") return { message: "Ce mot de passe est trop faible. Choisissez-en un autre." };
    if (error.code === "same_password") return { message: "Choisissez un mot de passe différent de l'ancien." };
    return { message: "Le mot de passe n'a pas pu être enregistré. Réessayez dans un instant." };
  }

  redirect("/mes-conges");
}
