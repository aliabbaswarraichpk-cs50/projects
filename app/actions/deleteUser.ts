"use server";

import { createClient } from "@/lib/supabase/server";

export async function deleteAuthUser(userId: string) {
  const supabase = await createClient();
  
  // Get service role client for admin operations
  const { createClient: createAdminClient } = await import("@supabase/supabase-js");
  
  const adminClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  await adminClient.auth.admin.deleteUser(userId);
}