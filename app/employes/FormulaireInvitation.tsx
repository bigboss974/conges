"use client";

import { useActionState } from "react";
import { ErreurChamp, Message } from "@/components/ui/Message";
import { classesBouton, classesChamp, classesLabel } from "@/components/ui/styles";
import { inviterEmploye, type EtatInvitation } from "./actions";

const etatInitial: EtatInvitation = { ok: false, message: null };

const CHAMPS = [
  { nom: "prenom", libelle: "Prénom", type: "text", autoComplete: "off" },
  { nom: "nom", libelle: "Nom", type: "text", autoComplete: "off" },
  { nom: "email", libelle: "E-mail professionnel", type: "email", autoComplete: "off" },
] as const;

export function FormulaireInvitation() {
  const [etat, action, enCours] = useActionState(inviterEmploye, etatInitial);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {CHAMPS.map((c) => {
        const erreur = etat.erreurs?.[c.nom];
        return (
          <div key={c.nom}>
            <label htmlFor={`invit-${c.nom}`} className={classesLabel}>
              {c.libelle}
            </label>
            <input
              id={`invit-${c.nom}`}
              name={c.nom}
              type={c.type}
              autoComplete={c.autoComplete}
              required
              defaultValue={etat.valeurs?.[c.nom] ?? ""}
              aria-invalid={Boolean(erreur)}
              aria-describedby={erreur ? `invit-${c.nom}-err` : undefined}
              className={classesChamp}
            />
            {erreur && <ErreurChamp id={`invit-${c.nom}-err`}>{erreur}</ErreurChamp>}
          </div>
        );
      })}

      {etat.message && <Message apparition variante={etat.ok ? "succes" : "erreur"}>{etat.message}</Message>}

      <button type="submit" disabled={enCours} className={classesBouton("principal")}>
        {enCours ? "Envoi…" : "Envoyer l'invitation"}
      </button>
      <p className="text-[13px] text-texte-doux">
        La personne reçoit un e-mail pour choisir son mot de passe. Le lien est valable 1 heure.
      </p>
    </form>
  );
}
