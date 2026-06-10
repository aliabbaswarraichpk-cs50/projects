import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentDashboardClient from "./StudentDashboardClient";

export default async function StudentDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Get student profile
  const { data: student } = await supabase
    .from("students")
    .select("*, programs(name), sessions(name)")
    .eq("profile_id", user.id)
    .single();

  if (!student) redirect("/login");

  // Get attendance stats
  const { data: attendance } = await supabase
    .from("attendance")
    .select("status")
    .eq("student_id", student.id);

  // Get marks
  const { data: marks } = await supabase
    .from("marks")
    .select("*, subjects(name), exams(name)")
    .eq("student_id", student.id);

  // Get announcements
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .order("id", { ascending: false })
    .limit(5);

  const presentCount = attendance?.filter((a) => a.status === "Present").length || 0;
  const absentCount = attendance?.filter((a) => a.status === "Absent").length || 0;
  const totalDays = attendance?.length || 0;
  const attendancePercent = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;

  return (
    <StudentDashboardClient
      student={student}
      presentCount={presentCount}
      absentCount={absentCount}
      totalDays={totalDays}
      attendancePercent={attendancePercent}
      marks={marks || []}
      announcements={announcements || []}
    />
  );
}