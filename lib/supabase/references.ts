import "server-only";
import { creerClientSupabase } from "./server";

/**
 * Années de début des périodes de référence ouvertes par le chef, triées.
 * Renvoie null si la lecture échoue (à afficher comme une erreur).
 */
export async function lireReferencesOuvertes(): Promise<number[] | null> {
  const supabase = await creerClientSupabase();
  const { data, error } = await supabase
    .from("previsionnels")
    .select("annee")
    .eq("ouverte", true)
    .order("annee");
  if (error) return null;
  return (data ?? []).map((p) => p.annee as number);
}
