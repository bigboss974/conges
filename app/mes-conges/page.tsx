import { CalendarPlus, Lock } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { BadgeStatut } from "@/components/ui/BadgeStatut";
import { BadgeType } from "@/components/ui/BadgeType";
import { ChargementPage } from "@/components/ui/ChargementPage";
import { EnTete } from "@/components/ui/EnTete";
import { EtatVide } from "@/components/ui/EtatVide";
import { Message } from "@/components/ui/Message";
import { OngletsAnnee } from "@/components/ui/OngletsAnnee";
import { classesPanneau } from "@/components/ui/styles";
import { estModifiableParEmploye, totauxParType } from "@/lib/regles/periodes";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import { TYPES_CONGE, type Periode, type StatutPrevisionnel } from "@/types";
import { FormulairePeriode } from "./FormulairePeriode";
import { LignePeriode } from "./LignePeriode";

export default function PageMesConges({ searchParams }: PageProps<"/mes-conges">) {
  return (
    <Suspense fallback={<Chargement />}>
      <MesConges searchParams={searchParams} />
    </Suspense>
  );
}

function Chargement() {
  return <ChargementPage libelle="Chargement de vos congés…" />;
}

async function MesConges({ searchParams }: { searchParams: PageProps<"/mes-conges">["searchParams"] }) {
  // Contenu propre à l'utilisateur et à la date du jour : calculé à chaque requête.
  await connection();
  const profil = await getProfilCourant();
  const anneeCourante = new Date().getFullYear();
  const anneesProposees = [anneeCourante, anneeCourante + 1];

  const { annee: anneeParam } = await searchParams;
  const anneeDemandee = Number(anneeParam);
  const annee = anneesProposees.includes(anneeDemandee) ? anneeDemandee : anneeCourante;

  const supabase = await creerClientSupabase();
  const [{ data: previsionnel }, { data: periodes, error }] = await Promise.all([
    supabase.from("previsionnels").select("statut").eq("annee", annee).maybeSingle(),
    supabase
      .from("periodes")
      .select("id, employe_id, date_debut, date_fin, type, annee, modifie_le")
      .eq("employe_id", profil.id)
      .eq("annee", annee)
      .order("date_debut"),
  ]);

  const statut: StatutPrevisionnel = previsionnel?.statut ?? "ouvert";
  const modifiable = estModifiableParEmploye(statut);
  const liste = (periodes ?? []) as Periode[];
  const totaux = totauxParType(liste);

  return (
    <>
      <EnTete profil={profil} />
      <main className="mx-auto w-full max-w-[1280px] p-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <h1 className="mr-auto text-[32px] font-bold">Mes congés {annee}</h1>
          <BadgeStatut statut={statut} />
          <OngletsAnnee annees={anneesProposees} active={annee} lien={(a) => `/mes-conges?annee=${a}`} />
        </div>

        {!modifiable && (
          <Message variante="info" icone={Lock} className="mb-6">
            Le prévisionnel {annee} a été validé par votre chef de service. Vos périodes ne sont plus
            modifiables. Pour tout changement, contactez-le.
          </Message>
        )}

        <div className="grid grid-cols-[2fr_1fr] gap-4">
          <section className={classesPanneau} aria-labelledby="titre-periodes">
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <h2 id="titre-periodes" className="text-xl font-bold">
                Mes périodes prévues
              </h2>
              {liste.length > 0 && (
                <span className="text-sm text-texte-doux">
                  {liste.length} période{liste.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {error ? (
              <Message variante="erreur" className="mt-4">
                Impossible de charger vos périodes. Rechargez la page dans un instant.
              </Message>
            ) : liste.length === 0 ? (
              <EtatVide icone={CalendarPlus} titre={`Aucune période prévue pour ${annee}.`}>
                {modifiable && "Ajoutez votre première période avec le formulaire « Nouvelle période »."}
              </EtatVide>
            ) : (
              <ul>
                {liste.map((p) => (
                  <LignePeriode key={`${p.id}-${p.modifie_le}`} periode={p} modifiable={modifiable} />
                ))}
              </ul>
            )}
          </section>

          <div className="flex flex-col gap-4 self-start">
            {modifiable && (
              <section className={classesPanneau} aria-labelledby="titre-nouvelle">
                <h2 id="titre-nouvelle" className="mb-4 text-xl font-bold">
                  Nouvelle période
                </h2>
                <FormulairePeriode annee={annee} />
              </section>
            )}
            <section className={`${classesPanneau} self-start`} aria-labelledby="titre-recap">
              <h2 id="titre-recap" className="mb-4 text-xl font-bold">
                Récapitulatif {annee}
              </h2>
              <ul className="flex flex-col">
                {TYPES_CONGE.map((t) => (
                  <li key={t} className="flex items-center justify-between border-b border-bordure py-2 last:border-b-0">
                    <BadgeType type={t} avecLibelle />
                    <span className="font-bold">
                      {totaux[t]} j
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-bordure pt-4 text-[13px] text-texte-doux">Jours ouvrables : du lundi au samedi, dimanches exclus.</p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
