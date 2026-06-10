import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TeacherDashboardClient from "./TeacherDashboardClient";

export default async function TeacherDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: teacher } = await supabase
    .from("teachers")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!teacher) {
    redirect("/login");
  }

  const { data: teacherSubjects } = await supabase
    .from("teacher_subjects")
    .select("*, subjects(name), programs(name), sessions(name)")
    .eq("teacher_id", teacher.id);

  return (
    <TeacherDashboardClient
      teacher={teacher}
      teacherSubjects={teacherSubjects || []}
    />
  );
}