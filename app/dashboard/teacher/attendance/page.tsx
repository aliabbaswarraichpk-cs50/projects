import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TeacherAttendanceClient from "./TeacherAttendanceClient";

export default async function TeacherAttendancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: teacher } = await supabase
    .from("teachers")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!teacher) redirect("/login");

  const { data: teacherSubjects } = await supabase
    .from("teacher_subjects")
    .select("*, programs(id, name), sessions(id, name), subjects(id, name)")
    .eq("teacher_id", teacher.id);

  const uniquePrograms = Array.from(
    new Map(
      teacherSubjects?.map((ts) => [ts.programs?.id, ts.programs]) || []
    ).values()
  );

  const uniqueSessions = Array.from(
    new Map(
      teacherSubjects?.map((ts) => [ts.sessions?.id, ts.sessions]) || []
    ).values()
  );

  return (
    <TeacherAttendanceClient
      teacher={teacher}
      programs={uniquePrograms}
      sessions={uniqueSessions}
      teacherSubjects={teacherSubjects || []}
    />
  );
}