"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { creerClientAdmin, invitationConfiguree } from "@/lib/supabase/admin";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import { aDroitsChef, estChefTitulaire, validerInvitation, type ErreursInvitation } from "@/lib/regles/employes";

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
  return aDroitsChef(profil.role) ? profil : null;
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

  // Le RLS limite la modification au chef et à l'adjoint ; la base refuse aussi de désactiver
  // son propre compte ou celui du chef titulaire.
  const supabase = await creerClientSupabase();
  const { data, error } = await supabase.from("profils").update({ actif }).eq("id", id).select("id");

  if (error) {
    // P0001 : refus de la base (son propre compte ou le compte du chef titulaire).
    return {
      ok: false,
      message:
        error.code === "P0001"
          ? "Ce compte ne peut pas être désactivé."
          : "La modification a échoué. Réessayez dans un instant.",
    };
  }
  if (!data?.length) return { ok: false, message: "Compte introuvable." };

  revalidatePath("/employes");
  return { ok: true, message: actif ? "Compte réactivé." : "Compte désactivé." };
}

export type EtatAdjoint = { ok: boolean; message: string | null };

/** Traduit une erreur des fonctions nommer_adjoint / retirer_adjoint en message compréhensible. */
function messageErreurAdjoint(code: string | undefined): string {
  switch (code) {
    case "42501":
      return "Seul le chef de service peut nommer ou retirer l'adjoint.";
    case "P0001":
      return "Seul un employé actif peut être nommé adjoint.";
    default:
      return "La modification a échoué. Réessayez dans un instant.";
  }
}

/**
 * Nomme un employé adjoint remplaçant (mêmes droits que le chef), ou retire les droits de l'adjoint.
 * Réservé au chef titulaire : vérifié ici, et par la base dans nommer_adjoint / retirer_adjoint.
 * Un seul adjoint : en nommer un nouveau retire les droits du précédent.
 */
export async function changerAdjoint(_etat: EtatAdjoint, formData: FormData): Promise<EtatAdjoint> {
  const profil = await getProfilCourant();
  if (!estChefTitulaire(profil.role)) {
    return { ok: false, message: "Seul le chef de service peut nommer ou retirer l'adjoint." };
  }

  const id = String(formData.get("id") ?? "");
  const nommer = formData.get("nommer") === "true";
  if (!id) return { ok: false, message: "Compte introuvable." };

  const supabase = await creerClientSupabase();
  const { error } = nommer
    ? await supabase.rpc("nommer_adjoint", { p_id: id })
    : await supabase.rpc("retirer_adjoint");

  if (error) return { ok: false, message: messageErreurAdjoint(error.code) };

  revalidatePath("/employes");
  return { ok: true, message: nommer ? "Adjoint nommé." : "Droits d'adjoint retirés." };
}
