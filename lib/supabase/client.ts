import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

let clientInstance: any = null;

export function createClient() {
  if (clientInstance) return clientInstance;

  const url = supabaseUrl && !supabaseUrl.includes("your-project-ref")
    ? supabaseUrl
    : "";

  const key = supabaseAnonKey && supabaseAnonKey.length > 20
    ? supabaseAnonKey
    : "";

  if (!url || !key) {
    if (typeof window !== "undefined") {
      console.warn("[Supabase Client] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
    }
  }

  try {
    clientInstance = createBrowserClient(url, key);
    return clientInstance;
  } catch (e) {
    console.error("Error creating browser client:", e);
    return createBrowserClient(url || "https://unconfigured.supabase.co", key || "unconfigured-key");
  }
}
