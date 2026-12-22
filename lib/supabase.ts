import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createServerSupabase() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (items: { name: string; value: string; options: Parameters<typeof store.set>[2] }[]) => {
          items.forEach(({ name, value, options }) => store.set(name, value, options));
        },
      },
    },
  );
}
