/**
 * Zero-dependency server-side Supabase REST / Auth / Storage client.
 * Never import this module from client components — it uses SUPABASE_SERVICE_ROLE_KEY.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return {
    url: url.replace(/\/$/, ""),
    anonKey,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
}

export function isSupabaseMode(): boolean {
  return process.env.BUGLOOM_STORAGE_MODE === "supabase" && getSupabaseConfig() !== null;
}

export async function supabaseRest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    useServiceRole?: boolean;
    prefer?: string;
  } = {}
): Promise<{ data: T | null; error: string | null; status: number }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { data: null, error: "Supabase environment variables are not configured.", status: 500 };
  }

  const key = options.useServiceRole && cfg.serviceRoleKey ? cfg.serviceRoleKey : cfg.anonKey;
  const headers: Record<string, string> = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    return { data: null, error: errText, status: res.status };
  }

  const text = await res.text();
  if (!text) return { data: null, error: null, status: res.status };
  return { data: JSON.parse(text) as T, error: null, status: res.status };
}
