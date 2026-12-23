import { createClient } from "@supabase/supabase-js";

function create(url: string, key: string) {
  return createClient(url, key, {
    db: { schema: "api" },
    auth: {
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

let client: ReturnType<typeof create> | null = null;

/**
 * Browser-only Supabase client. Only the publishable key is used here; the
 * service role key must never reach the bundle. All data goes through the
 * exposed "api" schema (RPC only).
 */
export function getSupabase() {
  if (client) return client;

  const { url, key } = (() => {
    let url, key;
    if (typeof window === "undefined") {
      url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    } else {
      const config = window.APP_RUNTIME_CONFIG;
      url = config.SUPABASE_URL;
      key = config.SUPABASE_PUBLISHABLE_KEY;
    }

    return { url, key };
  })();
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY wajib diisi.",
    );
  }
  client = create(url, key);
  return client;
}
