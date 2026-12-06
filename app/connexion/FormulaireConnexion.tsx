"use client";

import { useActionState } from "react";
import { Message } from "@/components/ui/Message";
import { classesBouton, classesChamp, classesLabel } from "@/components/ui/styles";
import { connexion, type EtatConnexion } from "./actions";

const etatInitial: EtatConnexion = { message: null };

export function FormulaireConnexion({ avertissement }: { avertissement?: string }) {
  const [etat, action, enCours] = useActionState(connexion, etatInitial);
  const message = etat.message ?? avertissement;

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {message && <Message apparition variante="erreur">{message}</Message>}
      <div>
        <label htmlFor="email" className={classesLabel}>
          E-mail
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={classesChamp} />
      </div>
      <div>
        <label htmlFor="mot_de_passe" className={classesLabel}>
          Mot de passe
        </label>
        <input
          id="mot_de_passe"
          name="mot_de_passe"
          type="password"
          autoComplete="current-password"
          required
          className={classesChamp}
        />
      </div>
      <button type="submit" disabled={enCours} className={classesBouton("principal", "mt-2 w-full")}>
        {enCours ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
