import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TeacherMarksClient from "./TeacherMarksClient";

export default async function TeacherMarksPage() {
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
    .select("*, subjects(id, name), programs(id, name), sessions(id, name)")
    .eq("teacher_id", teacher.id);

  const { data: exams } = await supabase
    .from("exams")
    .select("*")
    .order("name");

  return (
    <TeacherMarksClient
      teacher={teacher}
      teacherSubjects={teacherSubjects || []}
      exams={exams || []}
    />
  );
}