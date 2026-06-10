import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentAttendanceClient from "./StudentAttendanceClient";

export default async function StudentAttendancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("profile_id", user.id)
    .single();

  if (!student) redirect("/login");

  const { data: attendance } = await supabase
    .from("attendance")
    .select("*, subjects(name)")
    .eq("student_id", student.id)
    .order("attendance_date", { ascending: true });

  // Get unique subjects from attendance
  const subjectMap = new Map();
  attendance?.forEach((a) => {
    if (a.subject_id && a.subjects) {
      subjectMap.set(a.subject_id, a.subjects);
    }
  });
  const subjects = Array.from(subjectMap.entries()).map(([id, s]) => ({
    id,
    name: s.name,
  }));

  return (
    <StudentAttendanceClient
      student={student}
      attendance={attendance || []}
      subjects={subjects}
    />
  );
}