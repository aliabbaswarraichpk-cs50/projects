"use server";

import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function deleteTeacher(teacherId: string) {
  const supabase = await createClient();

  // Get teacher user_id first
  const { data: teacher } = await supabase
    .from("teachers")
    .select("user_id")
    .eq("id", teacherId)
    .single();

  // Remove teacher from attendance records
  await supabase
    .from("attendance")
    .update({ teacher_id: null })
    .eq("teacher_id", teacherId);

  // Delete teacher_subjects
  await supabase
    .from("teacher_subjects")
    .delete()
    .eq("teacher_id", teacherId);

  // Delete teacher record
  await supabase
    .from("teachers")
    .delete()
    .eq("id", teacherId);

  // Delete profile and auth user
  if (teacher?.user_id) {
    await supabase
      .from("profiles")
      .delete()
      .eq("id", teacher.user_id);

    // Delete from Supabase Auth using service role
    const adminClient = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    await adminClient.auth.admin.deleteUser(teacher.user_id);
  }
}