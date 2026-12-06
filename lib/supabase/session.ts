import "server-only";
import { redirect } from "next/navigation";
import { creerClientSupabase } from "./server";
import type { Profil } from "@/types";

/**
 * Renvoie le profil de l'utilisateur connecté, lu en base (jamais depuis le navigateur).
 * Redirige vers /connexion si personne n'est connecté ou si le compte est désactivé.
 */
export async function getProfilCourant(): Promise<Profil> {
  const supabase = await creerClientSupabase();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/connexion");

  const { data: profil } = await supabase
    .from("profils")
    .select("id, nom, prenom, role, actif")
    .eq("id", userId)
    .single();

  if (!profil || !profil.actif) {
    await supabase.auth.signOut();
    redirect("/connexion?raison=inactif");
  }

  return profil as Profil;
}
