"use server";

import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function createStudent(data: {
  full_name: string;
  roll_number: string;
  program_id: number;
  session_id: number;
  email?: string;
  password?: string;
}) {
  const supabase = await createClient();

  let userId = null;

  if (data.email && data.password) {
    // Use admin client so current session is NOT affected
    const adminClient = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Create auth user without affecting current session
    const { data: authData, error: authError } =
      await adminClient.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true,
        user_metadata: {
          full_name: data.full_name,
          role: "student",
        },
      });

    if (authError) throw new Error(authError.message);

    userId = authData.user?.id;

    if (userId) {
      await supabase.from("profiles").insert({
        id: userId,
        full_name: data.full_name,
        role: "student",
      });
    }
  }

  const { error } = await supabase.from("students").insert({
    full_name: data.full_name,
    roll_number: data.roll_number,
    program_id: data.program_id,
    session_id: data.session_id,
    email: data.email || null,
    profile_id: userId,
  });

  if (error) throw new Error(error.message);
}