"use client";

import { UserCheck, UserX } from "lucide-react";
import { useActionState } from "react";
import { ErreurChamp } from "@/components/ui/Message";
import { classesActionLigne } from "@/components/ui/styles";
import { changerActivation, type EtatActivation } from "./actions";

const etatInitial: EtatActivation = { ok: false, message: null };

export function BoutonActivation({ id, nom, actif }: { id: string; nom: string; actif: boolean }) {
  const [etat, action, enCours] = useActionState(changerActivation, etatInitial);

  return (
    <div className="flex flex-col items-end">
      <form
        action={action}
        onSubmit={(e) => {
          const question = actif
            ? `Désactiver le compte de ${nom} ? Cette personne ne pourra plus se connecter. Ses périodes restent dans les prévisionnels.`
            : `Réactiver le compte de ${nom} ?`;
          if (!window.confirm(question)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="actif" value={String(!actif)} />
        {actif ? (
          <button type="submit" disabled={enCours} className={`${classesActionLigne} hover:bg-erreur-fond`}>
            <UserX size={16} aria-hidden className="text-erreur" />
            Désactiver
          </button>
        ) : (
          <button type="submit" disabled={enCours} className={`${classesActionLigne} hover:bg-secondaire`}>
            <UserCheck size={16} aria-hidden />
            Réactiver
          </button>
        )}
      </form>
      {etat.message && !etat.ok && (
        <div role="alert">
          <ErreurChamp>{etat.message}</ErreurChamp>
        </div>
      )}
    </div>
  );
}
