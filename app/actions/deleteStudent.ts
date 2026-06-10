"use server";

import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function deleteStudent(studentId: number) {
  const supabase = await createClient();

  // Get student profile_id first
  const { data: student } = await supabase
    .from("students")
    .select("profile_id")
    .eq("id", studentId)
    .single();

  // Delete student record
  await supabase.from("students").delete().eq("id", studentId);

  // If student has auth account, delete it too
  if (student?.profile_id) {
    const adminClient = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    await adminClient.auth.admin.deleteUser(student.profile_id);
  }
}