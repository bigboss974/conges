import { CalendarOff, CalendarX, CircleAlert, CircleCheck, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BadgeStatut } from "@/components/ui/BadgeStatut";
import { CarteChiffre } from "@/components/ui/CarteChiffre";
import { ChargementPage } from "@/components/ui/ChargementPage";
import { EnTete } from "@/components/ui/EnTete";
import { EtatVide } from "@/components/ui/EtatVide";
import { Message } from "@/components/ui/Message";
import { OngletsAnnee } from "@/components/ui/OngletsAnnee";
import { anneauFocus, classesOnglet, classesPanneau } from "@/components/ui/styles";
import { formaterDate, formaterDateCourte } from "@/lib/regles/periodes";
import { isoDuJour } from "@/lib/regles/planning";
import {
  choisirReference,
  libelleReference,
  libelleReferenceLong,
  referenceCourante,
  referencesProposees,
} from "@/lib/regles/reference";
import {
  absentsDetailParJour,
  joursDeLaReference,
  picAbsents,
  plagesEnAlerte,
  SEUIL_PAR_DEFAUT,
  syntheseParJour,
  syntheseParMois,
  syntheseParSemaine,
  VUES,
  type Synthese,
  type Vue,
} from "@/lib/regles/tableau";
import { creerClientSupabase } from "@/lib/supabase/server";
import { lireReferencesOuvertes } from "@/lib/supabase/references";
import { getProfilCourant } from "@/lib/supabase/session";
import type { Periode, StatutPrevisionnel } from "@/types";
import { FormulairePeriodesOuvertes } from "./FormulairePeriodesOuvertes";
import { FormulaireSeuil } from "./FormulaireSeuil";
import { aDroitsChef } from "@/lib/regles/employes";

export default function PageTableauDeBord({ searchParams }: PageProps<"/tableau-de-bord">) {
  return (
    <Suspense fallback={<ChargementPage libelle="Chargement du tableau de bord…" />}>
      <TableauDeBord searchParams={searchParams} />
    </Suspense>
  );
}

const LIBELLES_VUE: Record<Vue, string> = { jour: "Par jour", semaine: "Par semaine", mois: "Par mois" };

function pluriel(nb: number, mot: string): string {
  return `${nb} ${mot}${nb > 1 ? "s" : ""}`;
}

function plage(debut: string, fin: string): string {
  return debut === fin ? formaterDate(debut) : `du ${formaterDate(debut)} au ${formaterDate(fin)}`;
}

async function TableauDeBord({ searchParams }: { searchParams: PageProps<"/tableau-de-bord">["searchParams"] }) {
  await connection();
  const profil = await getProfilCourant();
  if (!aDroitsChef(profil.role)) redirect("/mes-conges");

  const aujourdhui = new Date();
  // Le chef voit toutes les périodes candidates, ouvertes ou fermées.
  const ouvertes = await lireReferencesOuvertes();
  const anneesProposees = referencesProposees(true, ouvertes ?? [], aujourdhui);
  const anneeCourante = referenceCourante(aujourdhui);
  const params = await searchParams;
  const annee = choisirReference(params.annee, anneesProposees, ouvertes ?? [], aujourdhui) ?? anneeCourante;
  const ouverte = ouvertes?.includes(annee) ?? false;
  const libelle = libelleReference(annee);
  const vue: Vue = VUES.find((v) => v === params.vue) ?? "semaine";
  const lien = (a: number, v: Vue) => `/tableau-de-bord?annee=${a}&vue=${v}`;

  const supabase = await creerClientSupabase();
  const [{ data: previsionnel }, { data: profils, error: erreurProfils }, { data: periodes, error: erreurPeriodes }] =
    await Promise.all([
      supabase.from("previsionnels").select("statut, seuil_alerte").eq("annee", annee).maybeSingle(),
      supabase.from("profils").select("id, nom, prenom, actif"),
      supabase.from("periodes").select("id, employe_id, date_debut, date_fin, type, annee, modifie_le").eq("annee", annee),
    ]);

  const statut: StatutPrevisionnel = previsionnel?.statut ?? "ouvert";
  const seuil: number = previsionnel?.seuil_alerte ?? SEUIL_PAR_DEFAUT;
  const liste = (periodes ?? []) as Periode[];
  const nomParId = Object.fromEntries(
    (profils ?? []).map((p) => [p.id, [p.prenom, p.nom].filter(Boolean).join(" ") || "Sans nom"]),
  );
  const noms = (ids: string[]) =>
    ids
      .map((id) => nomParId[id] ?? "Employé inconnu")
      .sort((a, b) => a.localeCompare(b, "fr"))
      .join(", ");

  const jours = joursDeLaReference(annee);
  const detail = absentsDetailParJour(liste, jours);
  const plages = plagesEnAlerte(jours, detail, seuil);
  const joursEnAlerte = plages.reduce((total, p) => total + p.joursEnAlerte, 0);
  const pic = picAbsents(jours, detail);
  const isoAujourdhui = isoDuJour(aujourdhui);
  const absentsAujourdhui = annee === anneeCourante ? (detail[isoAujourdhui] ?? []) : null;
  const synthese =
    vue === "jour"
      ? syntheseParJour(jours, detail, seuil)
      : vue === "mois"
        ? syntheseParMois(jours, detail, seuil)
        : syntheseParSemaine(jours, detail, seuil);

  const erreur = erreurProfils || erreurPeriodes || !ouvertes;

  return (
    <>
      <EnTete profil={profil} />
      <main className="mx-auto w-full max-w-[1280px] p-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="mr-auto">
            <h1 className="text-[32px] font-bold">Tableau de bord {libelle}</h1>
            <p className="text-sm text-texte-doux">Période de référence {libelleReferenceLong(annee)}</p>
          </div>
          <BadgeStatut statut={statut} />
          <OngletsAnnee annees={anneesProposees} active={annee} lien={(a) => lien(a, vue)} />
        </div>

        {ouvertes && !ouverte && (
          <Message variante="info" icone={CalendarOff} className="mb-6">
            Cette période est fermée : les employés ne la voient pas. Cochez-la dans « Périodes ouvertes » pour
            l&apos;ouvrir.
          </Message>
        )}

        {erreur ? (
          <Message variante="erreur">Impossible de charger le tableau de bord. Rechargez la page dans un instant.</Message>
        ) : (
          <>
            <section aria-label="Chiffres clés" className="mb-6 grid grid-cols-4 gap-4">
              <CarteChiffre
                libelle="Jours en alerte"
                valeur={joursEnAlerte}
                detail={`Seuil : ${seuil} absents ou plus`}
                alerte={joursEnAlerte > 0}
              />
              <CarteChiffre
                libelle="Chevauchements"
                valeur={plages.length}
                detail={plages.length > 1 ? "plages de jours en alerte" : "plage de jours en alerte"}
                alerte={plages.length > 0}
              />
              <CarteChiffre
                libelle="Pic d'absents"
                valeur={pic?.nb ?? 0}
                detail={pic ? `le ${formaterDate(pic.iso)}` : "Aucune absence prévue"}
              />
              <CarteChiffre
                libelle="Absents aujourd'hui"
                valeur={absentsAujourdhui ? absentsAujourdhui.length : "—"}
                detail={
                  !absentsAujourdhui
                    ? `Période ${libelle} à venir`
                    : jours.find((j) => j.iso === isoAujourdhui)?.estDimanche
                      ? "Dimanche : non compté"
                      : absentsAujourdhui.length > 0
                        ? noms(absentsAujourdhui)
                        : "Tout le monde est présent"
                }
              />
            </section>

            <div className="grid grid-cols-[1fr_320px] gap-4">
              <div className="flex min-w-0 flex-col gap-4">
                <section className={classesPanneau} aria-labelledby="titre-chevauchements">
                  <h2 id="titre-chevauchements" className="mb-2 text-xl font-bold">
                    Chevauchements signalés
                  </h2>
                  {plages.length === 0 ? (
                    <EtatVide icone={CircleCheck} titre={`Aucun chevauchement en ${libelle}.`}>
                      Aucun jour n&apos;atteint le seuil de {seuil} absents.
                    </EtatVide>
                  ) : (
                    <ul className="mt-4 flex flex-col gap-2">
                      {plages.map((p) => (
                        <li
                          key={p.cle}
                          className="flex items-start gap-4 rounded-ds border border-bordure border-l-4 border-l-erreur px-4 py-2"
                        >
                          <CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0 text-erreur" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium first-letter:uppercase">{plage(p.debut, p.fin)}</p>
                            <p className="text-sm text-texte-doux">
                              {pluriel(p.joursEnAlerte, "jour")} en alerte · jusqu&apos;à {p.maxAbsents} absents le
                              même jour
                            </p>
                            <p className="mt-1 text-sm">{noms(p.employes)}</p>
                          </div>
                          <Link
                            href={`/planning?annee=${annee}&mois=${Number(p.debut.slice(5, 7))}`}
                            className={`shrink-0 rounded-ds px-2 py-1 text-sm font-medium text-primaire underline hover:bg-secondaire ${anneauFocus}`}
                          >
                            Voir sur le planning
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className={classesPanneau} aria-labelledby="titre-absents">
                  <div className="mb-4 flex flex-wrap items-center gap-4">
                    <h2 id="titre-absents" className="mr-auto text-xl font-bold">
                      Absents par période
                    </h2>
                    <nav className="flex gap-2" aria-label="Regroupement">
                      {VUES.map((v) => (
                        <Link
                          key={v}
                          href={lien(annee, v)}
                          aria-current={v === vue ? "page" : undefined}
                          className={classesOnglet(v === vue)}
                        >
                          {LIBELLES_VUE[v]}
                        </Link>
                      ))}
                    </nav>
                  </div>
                  {liste.length === 0 ? (
                    <EtatVide icone={CalendarX} titre={`Aucune période saisie pour ${libelle}.`}>
                      Les chiffres apparaîtront dès que les employés auront saisi leurs congés.
                    </EtatVide>
                  ) : (
                    <TableauSynthese vue={vue} lignes={synthese} seuil={seuil} noms={noms} />
                  )}
                </section>
              </div>

              <div className="flex flex-col gap-4 self-start">
                <section className={classesPanneau} aria-labelledby="titre-seuil">
                  <h2 id="titre-seuil" className="mb-4 text-xl font-bold">
                    Seuil d&apos;alerte
                  </h2>
                  <FormulaireSeuil key={`${annee}-${seuil}`} annee={annee} seuil={seuil} />
                </section>
                <section className={classesPanneau} aria-labelledby="titre-periodes-ouvertes">
                  <h2 id="titre-periodes-ouvertes" className="mb-4 text-xl font-bold">
                    Périodes ouvertes
                  </h2>
                  <FormulairePeriodesOuvertes
                    key={(ouvertes ?? []).join("-")}
                    candidates={anneesProposees}
                    ouvertes={ouvertes ?? []}
                  />
                </section>
                {Object.keys(nomParId).length === 0 && (
                  <section className={classesPanneau}>
                    <EtatVide icone={Users} titre="Aucun employé pour l'instant.">
                      Invitez-les depuis la page Employés.
                    </EtatVide>
                  </section>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
}

function TableauSynthese({
  vue,
  lignes,
  seuil,
  noms,
}: {
  vue: Vue;
  lignes: Synthese[];
  seuil: number;
  noms: (ids: string[]) => string;
}) {
  if (lignes.length === 0) {
    return <EtatVide icone={CalendarX} titre="Aucun absent sur cette période." />;
  }
  return (
    <div className="max-h-[560px] overflow-y-auto">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-carte">
          <tr className="border-b border-bordure text-texte-doux">
            <th className="py-2 pl-2 font-medium">{vue === "jour" ? "Jour" : vue === "mois" ? "Mois" : "Semaine"}</th>
            <th className="py-2 text-right font-medium">{vue === "jour" ? "Absents" : "Pic d'absents"}</th>
            {vue !== "jour" && <th className="py-2 text-right font-medium">Jours en alerte</th>}
            <th className="py-2 pl-6 font-medium">Qui</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => {
            const enAlerte = l.joursEnAlerte > 0;
            return (
              <tr
                key={l.cle}
                className={`border-b border-bordure align-top last:border-b-0 ${enAlerte ? "bg-erreur-fond" : "hover:bg-fond"}`}
              >
                <td className="py-2 pl-2 whitespace-nowrap">
                  {vue === "jour" ? (
                    <span className="font-medium first-letter:uppercase">{formaterDate(l.debut)}</span>
                  ) : (
                    <>
                      <span className="font-medium">{l.libelle}</span>
                      {vue === "semaine" && (
                        <span className="block text-texte-doux">
                          {formaterDateCourte(l.debut)} – {formaterDateCourte(l.fin)}
                        </span>
                      )}
                    </>
                  )}
                </td>
                <td className="py-2 text-right whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 font-bold">
                    {enAlerte && (
                      <>
                        <CircleAlert size={16} aria-hidden className="text-erreur" />
                        <span className="sr-only">Seuil de {seuil} atteint :</span>
                      </>
                    )}
                    {l.maxAbsents}
                  </span>
                </td>
                {vue !== "jour" && (
                  <td className="py-2 text-right">{l.joursEnAlerte > 0 ? l.joursEnAlerte : <span className="text-texte-doux">—</span>}</td>
                )}
                <td className="py-2 pl-6">
                  {l.employes.length > 0 ? noms(l.employes) : <span className="text-texte-doux">Personne</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
