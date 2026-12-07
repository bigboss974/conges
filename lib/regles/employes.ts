import type { CompteEmploye, Role } from "@/types";

/** Droits de chef de service : le chef titulaire et son adjoint remplaçant (mêmes droits). */
export function aDroitsChef(role: Role): boolean {
  return role === "chef" || role === "adjoint";
}

/** Seul le chef titulaire nomme ou retire l'adjoint. */
export function estChefTitulaire(role: Role): boolean {
  return role === "chef";
}

export const LIBELLES_ROLE: Record<Role, string> = {
  employe: "Employé",
  chef: "Chef de service",
  adjoint: "Adjoint (remplaçant)",
};

export type EtatCompte = "actif" | "invitation" | "desactive";

/** Un compte désactivé prime ; sinon, sans aucune connexion, l'invitation est en attente. */
export function etatCompte(compte: Pick<CompteEmploye, "actif" | "derniere_connexion">): EtatCompte {
  if (!compte.actif) return "desactive";
  if (!compte.derniere_connexion) return "invitation";
  return "actif";
}

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SaisieInvitation = { prenom: string; nom: string; email: string };

export type ErreursInvitation = Partial<Record<keyof SaisieInvitation, string>>;

/** Vérifie la saisie d'une invitation. Les mêmes règles s'appliquent côté serveur. */
export function validerInvitation(brut: {
  prenom: unknown;
  nom: unknown;
  email: unknown;
}): { ok: true; saisie: SaisieInvitation } | { ok: false; erreurs: ErreursInvitation } {
  const prenom = typeof brut.prenom === "string" ? brut.prenom.trim() : "";
  const nom = typeof brut.nom === "string" ? brut.nom.trim() : "";
  const email = typeof brut.email === "string" ? brut.email.trim().toLowerCase() : "";
  const erreurs: ErreursInvitation = {};

  if (!prenom || prenom.length > 50) erreurs.prenom = "Indiquez un prénom (50 caractères maximum).";
  if (!nom || nom.length > 50) erreurs.nom = "Indiquez un nom (50 caractères maximum).";
  if (!FORMAT_EMAIL.test(email) || email.length > 254) erreurs.email = "Indiquez une adresse e-mail valide.";

  return Object.keys(erreurs).length > 0 ? { ok: false, erreurs } : { ok: true, saisie: { prenom, nom, email } };
}

export const LONGUEUR_MIN_MOT_DE_PASSE = 8;
