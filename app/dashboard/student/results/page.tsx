import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentResultsClient from "./StudentResultsClient";

export default async function StudentResultsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: student } = await supabase
    .from("students")
    .select("*, programs(name), sessions(name)")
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
    .select("*, subjects(name), exams(name)")
    .eq("student_id", student.id);

  const { data: examSubjects } = await supabase
    .from("exam_subjects")
    .select("*")
    .eq("program_id", student.program_id);

  return (
    <StudentResultsClient
      student={student}
      exams={exams || []}
      marks={marks || []}
      examSubjects={examSubjects || []}
    />
  );
}