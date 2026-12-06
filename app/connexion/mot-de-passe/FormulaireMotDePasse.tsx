"use client";

import { useActionState } from "react";
import { Message } from "@/components/ui/Message";
import { classesBouton, classesChamp, classesLabel } from "@/components/ui/styles";
import { LONGUEUR_MIN_MOT_DE_PASSE } from "@/lib/regles/employes";
import { definirMotDePasse, type EtatMotDePasse } from "./actions";

const etatInitial: EtatMotDePasse = { message: null };

export function FormulaireMotDePasse() {
  const [etat, action, enCours] = useActionState(definirMotDePasse, etatInitial);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {etat.message && <Message apparition variante="erreur">{etat.message}</Message>}
      <div>
        <label htmlFor="mot_de_passe" className={classesLabel}>
          Nouveau mot de passe
        </label>
        <input
          id="mot_de_passe"
          name="mot_de_passe"
          type="password"
          autoComplete="new-password"
          minLength={LONGUEUR_MIN_MOT_DE_PASSE}
          required
          aria-describedby="aide-mdp"
          className={classesChamp}
        />
        <p id="aide-mdp" className="mt-2 text-[13px] text-texte-doux">
          Au moins {LONGUEUR_MIN_MOT_DE_PASSE} caractères.
        </p>
      </div>
      <div>
        <label htmlFor="confirmation" className={classesLabel}>
          Confirmez le mot de passe
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          className={classesChamp}
        />
      </div>
      <button type="submit" disabled={enCours} className={classesBouton("principal", "mt-2 w-full")}>
        {enCours ? "Enregistrement…" : "Enregistrer et continuer"}
      </button>
    </form>
  );
}
