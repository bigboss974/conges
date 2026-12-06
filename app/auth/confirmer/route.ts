import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { creerClientSupabase } from "@/lib/supabase/server";

// Lien reçu par e-mail (invitation ou mot de passe oublié) :
// vérifie le jeton, ouvre la session, puis envoie vers le choix du mot de passe.
const TYPES_ACCEPTES: EmailOtpType[] = ["invite", "recovery"];

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const destination = request.nextUrl.clone();
  destination.search = "";

  if (tokenHash && type && TYPES_ACCEPTES.includes(type)) {
    const supabase = await creerClientSupabase();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      destination.pathname = "/connexion/mot-de-passe";
      return NextResponse.redirect(destination);
    }
  }

  destination.pathname = "/connexion";
  destination.searchParams.set("raison", "lien");
  return NextResponse.redirect(destination);
}
