import { TriangleAlert, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BadgeCompte } from "@/components/ui/BadgeCompte";
import { ChargementPage } from "@/components/ui/ChargementPage";
import { EnTete } from "@/components/ui/EnTete";
import { EtatVide } from "@/components/ui/EtatVide";
import { Message } from "@/components/ui/Message";
import { classesPanneau } from "@/components/ui/styles";
import { aDroitsChef, estChefTitulaire, etatCompte, LIBELLES_ROLE } from "@/lib/regles/employes";
import { invitationConfiguree } from "@/lib/supabase/admin";
import { creerClientSupabase } from "@/lib/supabase/server";
import { getProfilCourant } from "@/lib/supabase/session";
import type { CompteEmploye } from "@/types";
import { BoutonActivation } from "./BoutonActivation";
import { BoutonAdjoint } from "./BoutonAdjoint";
import { FormulaireInvitation } from "./FormulaireInvitation";

export default function PageEmployes() {
  return (
    <Suspense fallback={<Chargement />}>
      <Employes />
    </Suspense>
  );
}

function Chargement() {
  return <ChargementPage libelle="Chargement des employés…" />;
}

function formaterJour(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

async function Employes() {
  await connection();
  const profil = await getProfilCourant();
  if (!aDroitsChef(profil.role)) redirect("/mes-conges");

  const supabase = await creerClientSupabase();
  const { data, error } = await supabase
    .from("profils")
    .select("id, nom, prenom, role, actif, email, invite_le, derniere_connexion")
    .order("nom")
    .order("prenom");

  const comptes = (data ?? []) as CompteEmploye[];
  // L'adjoint reste un employé du service : seul le chef titulaire n'est pas compté.
  const nbActifs = comptes.filter((c) => c.actif && c.role !== "chef").length;
  const titulaire = estChefTitulaire(profil.role);
  const configure = invitationConfiguree();

  return (
    <>
      <EnTete profil={profil} />
      <main className="mx-auto w-full max-w-[1280px] p-8">
        <div className="mb-6 flex items-center gap-4">
          <h1 className="mr-auto text-[32px] font-bold">Employés</h1>
          <span className="text-texte-doux">
            {nbActifs} employé{nbActifs > 1 ? "s" : ""} actif{nbActifs > 1 ? "s" : ""}
          </span>
        </div>

        <div className="grid grid-cols-[2fr_1fr] gap-4">
          <section className={classesPanneau} aria-labelledby="titre-comptes">
            <h2 id="titre-comptes" className="mb-2 text-xl font-bold">
              Comptes du service
            </h2>
            {error ? (
              <Message variante="erreur" className="mt-4">
                Impossible de charger les comptes. Rechargez la page dans un instant.
              </Message>
            ) : comptes.length === 0 ? (
              <EtatVide icone={Users} titre="Aucun compte pour l'instant.">
                Invitez vos employés avec le formulaire « Inviter un employé ».
              </EtatVide>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-bordure text-sm text-texte-doux">
                    <th className="py-2 pl-2 font-medium">Nom</th>
                    <th className="py-2 font-medium">E-mail</th>
                    <th className="py-2 font-medium">État</th>
                    <th className="py-2 font-medium">Dernière connexion</th>
                    <th className="py-2">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comptes.map((c) => {
                    const nom = [c.prenom, c.nom].filter(Boolean).join(" ") || c.email;
                    const estMoi = c.id === profil.id;
                    return (
                      <tr key={c.id} className="border-b border-bordure transition-colors last:border-b-0 hover:bg-fond">
                        <td className="py-4 pl-2 font-medium">
                          {nom}
                          {c.role !== "employe" && (
                            <span className="ml-2 text-sm font-normal text-texte-doux">{LIBELLES_ROLE[c.role]}</span>
                          )}
                        </td>
                        <td className="py-4 text-sm">{c.email}</td>
                        <td className="py-4">
                          <BadgeCompte etat={etatCompte(c)} />
                        </td>
                        <td className="py-4 text-sm text-texte-doux">{formaterJour(c.derniere_connexion)}</td>
                        <td className="py-4 pr-2 text-right">
                          <div className="flex items-start justify-end gap-2">
                            {/* Seul le chef titulaire nomme l'adjoint, parmi les employés actifs. */}
                            {titulaire && c.actif && c.role !== "chef" && (
                              <BoutonAdjoint id={c.id} nom={nom} estAdjoint={c.role === "adjoint"} />
                            )}
                            {/* Le compte du chef titulaire ne peut pas être désactivé. */}
                            {!estMoi && c.role !== "chef" && <BoutonActivation id={c.id} nom={nom} actif={c.actif} />}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <section className={`${classesPanneau} self-start`} aria-labelledby="titre-invitation">
            <h2 id="titre-invitation" className="mb-4 text-xl font-bold">
              Inviter un employé
            </h2>
            {configure ? (
              <FormulaireInvitation />
            ) : (
              <Message variante="info" icone={TriangleAlert}>
                L&apos;envoi d&apos;invitations n&apos;est pas encore configuré. Ajoutez la clé secrète Supabase
                dans <code>.env.local</code> (variable <code>SUPABASE_SERVICE_ROLE_KEY</code>), puis relancez
                l&apos;application.
              </Message>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
