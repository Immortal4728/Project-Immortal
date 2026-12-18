import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
    console.warn(
        "⚠️ Warning: Supabase URL or Publishable/Anon Key is missing. Check your .env.local file and restart your dev server."
    );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
