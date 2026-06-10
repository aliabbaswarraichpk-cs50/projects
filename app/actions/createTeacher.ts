"use server";

import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function createTeacher(data: {
  full_name: string;
  email: string;
  password: string;
  selectedSubjects: number[];
  selectedPrograms: number[];
  selectedSessions: number[];
}) {
  const adminClient = createSupabaseAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // Create auth user without affecting admin session
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: {
        full_name: data.full_name,
        role: "teacher",
      },
    });

  if (authError) throw new Error(authError.message);

  const userId = authData.user?.id;
  if (!userId) throw new Error("Failed to create user");

  const supabase = await createClient();

  // Insert profile
  await supabase.from("profiles").insert({
    id: userId,
    full_name: data.full_name,
    role: "teacher",
  });

  // Insert teacher
  const { data: teacherData, error: teacherError } = await supabase
    .from("teachers")
    .insert({ user_id: userId, full_name: data.full_name, email: data.email })
    .select()
    .single();

  if (teacherError) throw new Error(teacherError.message);

  // Insert teacher_subjects
  const assignments: any[] = [];
  for (const subjectId of data.selectedSubjects) {
    for (const programId of data.selectedPrograms) {
      for (const sessionId of data.selectedSessions) {
        assignments.push({
          teacher_id: teacherData.id,
          subject_id: subjectId,
          program_id: programId,
          session_id: sessionId,
        });
      }
    }
  }

  if (assignments.length > 0) {
    await supabase.from("teacher_subjects").insert(assignments);
  }
}