import { connection } from "next/server";
import { Suspense } from "react";
import { classesPanneau } from "@/components/ui/styles";
import { getProfilCourant } from "@/lib/supabase/session";
import { FormulaireMotDePasse } from "./FormulaireMotDePasse";

export default function PageMotDePasse() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="text-3xl font-bold">
            Congés<span className="text-accent">.</span>
          </div>
        </div>
        <section className={classesPanneau}>
          <Suspense fallback={<p className="text-texte-doux">Chargement…</p>}>
            <Contenu />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

async function Contenu() {
  await connection();
  const profil = await getProfilCourant();
  return (
    <>
      <h1 className="mb-2 text-xl font-bold">Bienvenue{profil.prenom ? `, ${profil.prenom}` : ""}</h1>
      <p className="mb-6 text-sm text-texte-doux">Choisissez votre mot de passe pour accéder à vos congés.</p>
      <FormulaireMotDePasse />
    </>
  );
}
