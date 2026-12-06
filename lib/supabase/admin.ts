import "server-only";
import { createClient } from "@supabase/supabase-js";

// Client administrateur : utilise la clé secrète. Côté serveur uniquement, et
// uniquement pour inviter des comptes (voir SECURITY.md, section Secrets).

export function invitationConfiguree(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function creerClientAdmin() {
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!cle) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante dans .env.local");

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, cle, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}
