"use server";

import { redirect } from "next/navigation";
import { creerClientSupabase } from "@/lib/supabase/server";

export type EtatConnexion = { message: string | null };

export async function connexion(_etat: EtatConnexion, formData: FormData): Promise<EtatConnexion> {
  const email = String(formData.get("email") ?? "").trim();
  const motDePasse = String(formData.get("mot_de_passe") ?? "");

  if (!email || !motDePasse) {
    return { message: "Saisissez votre e-mail et votre mot de passe." };
  }

  const supabase = await creerClientSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });

  if (error) {
    // Message volontairement neutre : ne révèle pas si l'e-mail existe.
    return { message: "E-mail ou mot de passe incorrect." };
  }

  redirect("/mes-conges");
}

export async function deconnexion() {
  const supabase = await creerClientSupabase();
  await supabase.auth.signOut();
  redirect("/connexion");
}
