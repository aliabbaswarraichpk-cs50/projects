import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentMarksClient from "./StudentMarksClient";

export default async function StudentMarksPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("profile_id", user.id)
    .single();

  if (!student) redirect("/login");

  // Only published exams
  const { data: exams } = await supabase
    .from("exams")
    .select("*")
    .eq("is_published", true)
    .order("exam_sequence");

  const { data: marks } = await supabase
    .from("marks")
    .select("*, subjects(name), exams(name, is_published)")
    .eq("student_id", student.id);

  const { data: examSubjects } = await supabase
    .from("exam_subjects")
    .select("*")
    .eq("program_id", student.program_id);

  return (
    <StudentMarksClient
      student={student}
      exams={exams || []}
      marks={marks || []}
      examSubjects={examSubjects || []}
    />
  );
}