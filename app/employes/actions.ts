"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { creerClientAdmin, invitationConfiguree } from "@/lib/supabase/admin";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import { validerInvitation, type ErreursInvitation } from "@/lib/regles/employes";

export type EtatInvitation = {
  ok: boolean;
  message: string | null;
  erreurs?: ErreursInvitation;
  valeurs?: { prenom: string; nom: string; email: string };
};

export type EtatActivation = { ok: boolean; message: string | null };

/** Toute action de cette page est réservée au chef, vérifié côté serveur. */
async function exigerChef() {
  const profil = await getProfilCourant();
  return profil.role === "chef" ? profil : null;
}

function messageErreurInvitation(code: string | undefined): string {
  switch (code) {
    case "email_exists":
    case "user_already_exists":
      return "Un compte existe déjà avec cet e-mail.";
    case "email_address_invalid":
      return "Cette adresse e-mail est refusée.";
    case "over_email_send_rate_limit":
      return "Trop d'e-mails envoyés récemment. Réessayez dans une heure.";
    default:
      return "L'invitation n'a pas pu être envoyée. Réessayez dans un instant.";
  }
}

/**
 * Adresse du site d'où part l'invitation (local, preview Vercel ou production),
 * pour que le lien de l'e-mail ramène au même site. Sans barre finale : le modèle d'e-mail
 * Supabase « Invite user » y ajoute lui-même « /auth/confirmer?token_hash=… ».
 * Supabase n'accepte cette adresse que si elle figure dans ses « Redirect URLs » :
 * sinon il revient à la « Site URL ». Une adresse falsifiée est donc sans effet.
 */
async function adresseDuSite(): Promise<string | undefined> {
  const h = await headers();
  const hote = h.get("x-forwarded-host") ?? h.get("host");
  const protocole = h.get("x-forwarded-proto") ?? (hote?.startsWith("localhost") ? "http" : "https");
  const origine = h.get("origin") ?? (hote ? `${protocole}://${hote}` : null);
  if (!origine) return undefined;
  try {
    return new URL(origine).origin;
  } catch {
    return undefined;
  }
}

export async function inviterEmploye(_etat: EtatInvitation, formData: FormData): Promise<EtatInvitation> {
  const chef = await exigerChef();
  if (!chef) return { ok: false, message: "Action réservée au chef de service." };

  const valeurs = {
    prenom: String(formData.get("prenom") ?? ""),
    nom: String(formData.get("nom") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const resultat = validerInvitation(valeurs);
  if (!resultat.ok) return { ok: false, message: null, erreurs: resultat.erreurs, valeurs };

  if (!invitationConfiguree()) {
    return { ok: false, message: "L'envoi d'invitations n'est pas encore configuré.", valeurs };
  }

  const { prenom, nom, email } = resultat.saisie;
  const { error } = await creerClientAdmin().auth.admin.inviteUserByEmail(email, {
    data: { prenom, nom },
    redirectTo: await adresseDuSite(),
  });

  if (error) return { ok: false, message: messageErreurInvitation(error.code), valeurs };

  revalidatePath("/employes");
  return { ok: true, message: `Invitation envoyée à ${prenom} ${nom}.` };
}

export async function changerActivation(_etat: EtatActivation, formData: FormData): Promise<EtatActivation> {
  const chef = await exigerChef();
  if (!chef) return { ok: false, message: "Action réservée au chef de service." };

  const id = String(formData.get("id") ?? "");
  const actif = formData.get("actif") === "true";
  if (!id) return { ok: false, message: "Compte introuvable." };
  if (id === chef.id && !actif) {
    return { ok: false, message: "Vous ne pouvez pas désactiver votre propre compte." };
  }

  // Le RLS limite la modification au chef ; la base refuse aussi l'auto-désactivation.
  const supabase = await creerClientSupabase();
  const { data, error } = await supabase.from("profils").update({ actif }).eq("id", id).select("id");

  if (error) return { ok: false, message: "La modification a échoué. Réessayez dans un instant." };
  if (!data?.length) return { ok: false, message: "Compte introuvable." };

  revalidatePath("/employes");
  return { ok: true, message: actif ? "Compte réactivé." : "Compte désactivé." };
}
