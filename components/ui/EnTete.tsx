import { CircleHelp, LogOut } from "lucide-react";
import { deconnexion } from "@/app/connexion/actions";
import type { Profil } from "@/types";
import { LienNav } from "./LienNav";
import { anneauFocus } from "./styles";
import { aDroitsChef, LIBELLES_ROLE } from "@/lib/regles/employes";

/** En-tête bleu marine avec le menu. Les liens du chef n'apparaissent que pour lui. */
export function EnTete({ profil }: { profil: Profil }) {
  const estChef = aDroitsChef(profil.role);
  const nomAffiche = [profil.prenom, profil.nom].filter(Boolean).join(" ") || "Mon compte";

  return (
    <header className="bg-primaire text-white">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center gap-8 px-8">
      <div className="text-xl font-bold tracking-wide">
        Congés<span className="text-accent">.</span>
      </div>
      <nav className="flex gap-2" aria-label="Menu principal">
        {estChef && <LienNav href="/planning">Planning du service</LienNav>}
        {estChef && <LienNav href="/tableau-de-bord">Tableau de bord</LienNav>}
        {estChef && <LienNav href="/employes">Employés</LienNav>}
        <LienNav href="/mes-conges">Mes congés</LienNav>
      </nav>
      <div className="ml-auto flex items-center gap-4 text-sm text-secondaire">
        <LienNav href="/aide">
          <CircleHelp size={16} aria-hidden />
          Aide
        </LienNav>
        <span>
          {nomAffiche} · {LIBELLES_ROLE[profil.role]}
        </span>
        <form action={deconnexion}>
          <button
            type="submit"
            className={`inline-flex cursor-pointer items-center gap-2 rounded-ds px-2 py-1 transition-colors hover:bg-white/15 hover:text-white ${anneauFocus}`}
          >
            <LogOut size={16} aria-hidden />
            Se déconnecter
          </button>
        </form>
      </div>
      </div>
    </header>
  );
}
