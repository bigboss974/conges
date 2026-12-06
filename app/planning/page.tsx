import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BadgeStatut } from "@/components/ui/BadgeStatut";
import { BadgeType } from "@/components/ui/BadgeType";
import { ChargementPage } from "@/components/ui/ChargementPage";
import { EnTete } from "@/components/ui/EnTete";
import { EtatVide } from "@/components/ui/EtatVide";
import { Message } from "@/components/ui/Message";
import { OngletsAnnee } from "@/components/ui/OngletsAnnee";
import { anneauFocus, classesOnglet, classesPanneau } from "@/components/ui/styles";
import { isoDuJour, joursDuMois, NOMS_MOIS, NOMS_MOIS_COURTS } from "@/lib/regles/planning";
import { SEUIL_PAR_DEFAUT } from "@/lib/regles/tableau";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import { TYPES_CONGE, type Periode, type StatutPrevisionnel } from "@/types";
import { BoutonValidation } from "./BoutonValidation";
import { PlanningInteractif } from "./PlanningInteractif";


export default function PagePlanning({ searchParams }: PageProps<"/planning">) {
  return (
    <Suspense fallback={<Chargement />}>
      <Planning searchParams={searchParams} />
    </Suspense>
  );
}

function Chargement() {
  return <ChargementPage libelle="Chargement du planning…" />;
}

const classesFleche = (inactif: boolean) =>
  `rounded-ds border-2 border-primaire p-1 text-primaire transition-colors hover:bg-secondaire ${anneauFocus} ${
    inactif ? "pointer-events-none opacity-40" : ""
  }`;

async function Planning({ searchParams }: { searchParams: PageProps<"/planning">["searchParams"] }) {
  await connection();
  const profil = await getProfilCourant();
  if (profil.role !== "chef") redirect("/mes-conges");

  const aujourdhui = new Date();
  const anneeCourante = aujourdhui.getFullYear();
  const anneesProposees = [anneeCourante, anneeCourante + 1];
  const params = await searchParams;
  const anneeDemandee = Number(params.annee);
  const annee = anneesProposees.includes(anneeDemandee) ? anneeDemandee : anneeCourante;
  const moisDemande = Number(params.mois);
  const mois =
    Number.isInteger(moisDemande) && moisDemande >= 1 && moisDemande <= 12
      ? moisDemande
      : annee === anneeCourante
        ? aujourdhui.getMonth() + 1
        : 1;

  const supabase = await creerClientSupabase();
  const [{ data: previsionnel }, { data: profils, error: erreurProfils }, { data: periodes, error: erreurPeriodes }] =
    await Promise.all([
      supabase.from("previsionnels").select("statut, seuil_alerte").eq("annee", annee).maybeSingle(),
      supabase.from("profils").select("id, nom, prenom, actif").order("nom").order("prenom"),
      supabase
        .from("periodes")
        .select("id, employe_id, date_debut, date_fin, type, annee, modifie_le")
        .eq("annee", annee)
        .order("date_debut"),
    ]);

  const statut: StatutPrevisionnel = previsionnel?.statut ?? "ouvert";
  const seuil: number = previsionnel?.seuil_alerte ?? SEUIL_PAR_DEFAUT;
  const liste = (periodes ?? []) as Periode[];
  const avecPeriodes = new Set(liste.map((p) => p.employe_id));
  // Comptes actifs, plus les comptes désactivés qui ont encore des périodes cette année.
  const lignes = (profils ?? [])
    .filter((p) => p.actif || avecPeriodes.has(p.id))
    .map((p) => ({ id: p.id, nom: [p.prenom, p.nom].filter(Boolean).join(" ") || "Sans nom", actif: p.actif }));

  const jours = joursDuMois(annee, mois);
  const lien = (a: number, m: number) => `/planning?annee=${a}&mois=${m}`;

  const enTeteMois = (
    <div className="mb-4 flex flex-wrap items-center gap-4">
      <h2 className="mr-auto text-xl font-bold">
        {NOMS_MOIS[mois - 1]} {annee}
      </h2>
      <div className="flex flex-wrap gap-4 text-sm text-texte-doux">
        {TYPES_CONGE.map((t) => (
          <BadgeType key={t} type={t} avecLibelle />
        ))}
        <span className="inline-flex items-center gap-2">
          <span className="rounded-ds bg-erreur-fond px-2 text-xs leading-5 font-bold text-texte shadow-[inset_0_0_0_2px_var(--color-erreur)]">
            {seuil}+
          </span>
          Seuil d&apos;absents atteint
          <Link href={`/tableau-de-bord?annee=${annee}`} className={`rounded-ds font-medium text-primaire underline ${anneauFocus}`}>
            Régler
          </Link>
        </span>
      </div>
      <div className="flex gap-2">
        <Link
          href={lien(annee, Math.max(1, mois - 1))}
          aria-label="Mois précédent"
          aria-disabled={mois === 1}
          tabIndex={mois === 1 ? -1 : undefined}
          className={classesFleche(mois === 1)}
        >
          <ChevronLeft size={20} aria-hidden />
        </Link>
        <Link
          href={lien(annee, Math.min(12, mois + 1))}
          aria-label="Mois suivant"
          aria-disabled={mois === 12}
          tabIndex={mois === 12 ? -1 : undefined}
          className={classesFleche(mois === 12)}
        >
          <ChevronRight size={20} aria-hidden />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <EnTete profil={profil} />
      <main className="mx-auto w-full max-w-[1280px] p-8">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <h1 className="mr-auto text-[32px] font-bold">Prévisionnel {annee}</h1>
          <BadgeStatut statut={statut} />
          <OngletsAnnee annees={anneesProposees} active={annee} lien={(a) => lien(a, a === annee ? mois : 1)} />
          <BoutonValidation key={`${annee}-${statut}`} annee={annee} statut={statut} />
        </div>

        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Choix du mois">
          {NOMS_MOIS.map((nom, i) => (
            <Link
              key={nom}
              href={lien(annee, i + 1)}
              aria-current={i + 1 === mois ? "page" : undefined}
              className={classesOnglet(i + 1 === mois)}
            >
              {NOMS_MOIS_COURTS[i]}
            </Link>
          ))}
        </nav>

        {erreurProfils || erreurPeriodes ? (
          <Message variante="erreur">Impossible de charger le planning. Rechargez la page dans un instant.</Message>
        ) : lignes.length === 0 ? (
          <section className={classesPanneau}>
            <EtatVide icone={Users} titre="Aucun employé pour l'instant.">
              Invitez-les depuis la page{" "}
              <Link href="/employes" className={`rounded-ds font-medium text-primaire underline ${anneauFocus}`}>
                Employés
              </Link>
              .
            </EtatVide>
          </section>
        ) : (
          <PlanningInteractif
            annee={annee}
            jours={jours}
            lignes={lignes}
            periodes={liste}
            seuil={seuil}
            aujourdhui={isoDuJour(aujourdhui)}
            enTete={enTeteMois}
          />
        )}
      </main>
    </>
  );
}
