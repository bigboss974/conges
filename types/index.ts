export const TYPES_CONGE = ["CA", "CT", "RECUP"] as const;
export type TypeConge = (typeof TYPES_CONGE)[number];

export const LIBELLES_TYPE: Record<TypeConge, string> = {
  CA: "Congé annuel",
  CT: "Congé trimestriel",
  RECUP: "Récupération",
};

/** chef : chef de service titulaire ; adjoint : remplaçant nommé par le chef, mêmes droits que lui. */
export type Role = "employe" | "chef" | "adjoint";

export type Profil = {
  id: string;
  nom: string;
  prenom: string;
  role: Role;
  actif: boolean;
};

/** Compte vu par le chef sur la page Employés. */
export type CompteEmploye = Profil & {
  email: string;
  invite_le: string | null;
  derniere_connexion: string | null;
};

export type Periode = {
  id: string;
  employe_id: string;
  date_debut: string; // AAAA-MM-JJ
  date_fin: string; // AAAA-MM-JJ
  type: TypeConge;
  annee: number;
  modifie_le: string;
};

export type StatutPrevisionnel = "ouvert" | "valide";

export type Previsionnel = {
  annee: number;
  statut: StatutPrevisionnel;
  seuil_alerte: number;
  /** Période ouverte aux employés (choisie par le chef). */
  ouverte: boolean;
};

/** Résultat renvoyé par une action de formulaire. */
export type EtatAction = {
  ok: boolean;
  message: string | null;
  erreurs?: Partial<Record<"date_debut" | "date_fin" | "type", string>>;
  /** Valeurs saisies, renvoyées en cas d'erreur pour ne pas vider le formulaire. */
  valeurs?: { date_debut: string; date_fin: string; type: string };
};
