const mode = process.env.BUGLOOM_STORAGE_MODE || "local";

console.log(`Checking Bugloom environment for mode: ${mode}`);

if (mode === "supabase") {
  const required = [
    "NEXT_PUBLIC_APP_URL",
    "BUGLOOM_SESSION_SECRET",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  ];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    console.error(`Missing required Supabase/Vercel env vars: ${missing.join(", ")}`);
    process.exit(1);
  }
  console.log("All Supabase production environment variables are present.");
} else {
  console.log("Local storage mode active — zero external credentials required.");
}
