import {
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  Info,
  LayoutDashboard,
  Lock,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { BadgeType } from "@/components/ui/BadgeType";
import { ChargementPage } from "@/components/ui/ChargementPage";
import { EnTete } from "@/components/ui/EnTete";
import { anneauFocus, classesBouton, classesPanneau } from "@/components/ui/styles";
import { libelleReference, libelleReferenceLong } from "@/lib/regles/reference";
import { lireReferencesOuvertes } from "@/lib/supabase/references";
import { getProfilCourant } from "@/lib/supabase/session";
import { LIBELLES_TYPE, TYPES_CONGE } from "@/types";
import { aDroitsChef } from "@/lib/regles/employes";

export default function PageAide() {
  return (
    <Suspense fallback={<ChargementPage libelle="Chargement de l'aide…" avecColonne={false} />}>
      <Aide />
    </Suspense>
  );
}

/** Rubrique de l'aide : icône dans un rond bleu clair, titre, explications et lien facultatif vers l'écran. */
function Rubrique({
  icone: Icone,
  titre,
  lien,
  libelleLien,
  children,
}: {
  icone: LucideIcon;
  titre: string;
  lien?: string;
  libelleLien?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${classesPanneau} flex flex-col gap-4`}>
      <div className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondaire">
          <Icone size={20} aria-hidden className="text-primaire" />
        </span>
        <h3 className="text-xl font-bold">{titre}</h3>
      </div>
      <div className="flex flex-1 flex-col gap-2 text-[15px]">{children}</div>
      {lien && libelleLien && (
        <Link
          href={lien}
          className={`self-start rounded-ds px-2 py-1 text-sm font-medium text-primaire underline hover:bg-secondaire ${anneauFocus}`}
        >
          {libelleLien}
        </Link>
      )}
    </section>
  );
}

async function Aide() {
  await connection();
  const profil = await getProfilCourant();
  const estChef = aDroitsChef(profil.role);
  const prenom = profil.prenom?.trim();
  const ouvertes = (await lireReferencesOuvertes()) ?? [];

  return (
    <>
      <EnTete profil={profil} />
      <main className="mx-auto w-full max-w-[1280px] p-8">
        <h1 className="mb-6 text-[32px] font-bold">Aide</h1>
        <div className="grid grid-cols-2 gap-4">
          <Rubrique icone={Info} titre={prenom ? `Bienvenue, ${prenom}` : "Bienvenue"}>
            <p>
              L&apos;application Congés a été créée pour faciliter la mise en place du prévisionnel des congés, en
              remplaçant les demandes papier : chacun indique ici ses congés prévus sur l&apos;année, et le chef de
              service voit l&apos;ensemble du service sur un calendrier.
            </p>
            <p>Cette application sert à planifier : la validation officielle de vos congés reste gérée comme aujourd&apos;hui.</p>
          </Rubrique>

          <Rubrique icone={CalendarRange} titre="Période de référence">
            <p>
              Les congés se planifient sur une période de référence qui va du 1er mai au 30 avril de l&apos;année
              suivante. Chaque période a son propre
              prévisionnel, validé séparément par le chef de service.
            </p>
            <p>
              Un congé doit être compris dans une seule période. Pour un congé à cheval sur le 30 avril et le 1er
              mai, saisissez deux périodes.
            </p>
            <p>
              {ouvertes.length === 0
                ? "Aucune période n'est ouverte à la saisie pour l'instant."
                : ouvertes.length === 1
                  ? `La période ouverte à la saisie va ${libelleReferenceLong(ouvertes[0])}.`
                  : `Périodes ouvertes à la saisie : ${ouvertes.map(libelleReference).join(", ")}.`}
              {estChef && " Vous choisissez les périodes ouvertes dans le Tableau de bord."}
            </p>
          </Rubrique>
        </div>

        <h2 className="mt-8 mb-4 text-2xl font-bold">Vos congés</h2>
        <div className="grid grid-cols-2 gap-4">
          <Rubrique icone={CalendarPlus} titre="Saisir une période" lien="/mes-conges" libelleLien="Aller à Mes congés">
            <p>
              Dans « Mes congés », indiquez la date de début, la date de fin et le type de congé. Vous pouvez
              modifier ou supprimer vos périodes tant que le prévisionnel n&apos;est pas validé.
            </p>
            <ul className="mt-2 flex flex-col gap-2">
              {TYPES_CONGE.map((type) => (
                <li key={type} className="flex items-center gap-2">
                  <BadgeType type={type} />
                  {LIBELLES_TYPE[type]}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-texte-doux">
              Les durées se comptent en jours ouvrables : du lundi au samedi, le dimanche n&apos;est pas compté.
            </p>
          </Rubrique>

          <Rubrique icone={Lock} titre="Prévisionnel validé" lien="/mes-conges" libelleLien="Voir mes congés">
            <p>
              Quand le chef de service valide le prévisionnel de l&apos;année, il est verrouillé : vous ne pouvez
              plus ajouter, modifier ni supprimer de période.
            </p>
            <p>
              Vous devrez alors vous adresser au chef de service pour tout changement.
            </p>
          </Rubrique>
        </div>

        {estChef && (
          <>
            <h2 className="mt-8 mb-4 text-2xl font-bold">Gestion du service</h2>
            <div className="grid grid-cols-3 gap-4">
              <Rubrique
                icone={CalendarDays}
                titre="Planning du service"
                lien="/planning"
                libelleLien="Ouvrir le planning"
              >
                <p>
                  Le calendrier montre les congés de tous les employés, mois par mois. Faites glisser une barre
                  pour déplacer une période, ou cliquez dessus pour changer ses dates ou son type.
                </p>
                <p>
                  Quand tout est prêt, validez le prévisionnel : il est alors verrouillé pour les employés. Vous
                  pouvez le rouvrir si besoin.
                </p>
              </Rubrique>

              <Rubrique
                icone={LayoutDashboard}
                titre="Tableau de bord"
                lien="/tableau-de-bord"
                libelleLien="Ouvrir le tableau de bord"
              >
                <p>
                  Retrouvez le nombre d&apos;absents par jour, par semaine ou par mois, et les chevauchements
                  signalés automatiquement.
                </p>
                <p>
                  Un jour passe en alerte quand le nombre d&apos;absents atteint le seuil, que vous réglez vous-même
                  (4 par défaut).
                </p>
              </Rubrique>

              <Rubrique icone={Users} titre="Employés" lien="/employes" libelleLien="Gérer les employés">
                <p>
                  Invitez un employé avec son prénom, son nom et son e-mail : il reçoit un lien pour choisir son
                  mot de passe.
                </p>
                <p>Désactivez le compte d&apos;une personne qui quitte le service : elle ne peut plus se connecter.</p>
                <p>
                  Pendant votre absence, nommez un adjoint remplaçant : il a les mêmes droits que vous jusqu&apos;à ce
                  que vous les lui retiriez. Un seul adjoint à la fois.
                </p>
              </Rubrique>
            </div>
          </>
        )}

        <div className="mt-8">
          <Link href={estChef ? "/planning" : "/mes-conges"} className={classesBouton("principal")}>
            {estChef ? "Commencer par le planning" : "Saisir mes congés"}
          </Link>
        </div>
      </main>
    </>
  );
}
