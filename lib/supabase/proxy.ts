import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Pages accessibles sans être connecté. */
function estPagePublique(pathname: string): boolean {
  return pathname === "/connexion" || pathname.startsWith("/auth/");
}

/**
 * Rafraîchit la session Supabase à chaque requête et renvoie vers /connexion
 * si personne n'est connecté. Contrôle « optimiste » : chaque page et chaque
 * action revérifient l'utilisateur côté serveur, et la base applique le RLS.
 */
export async function mettreAJourSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers ?? {}).forEach(([cle, valeur]) =>
            response.headers.set(cle, valeur),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const connecte = Boolean(data?.claims);
  const { pathname } = request.nextUrl;
  const pagePublique = estPagePublique(pathname);

  if (!connecte && !pagePublique) {
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Déjà connecté : inutile de revoir la page de connexion.
  if (connecte && pathname === "/connexion") {
    const url = request.nextUrl.clone();
    url.pathname = "/mes-conges";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
