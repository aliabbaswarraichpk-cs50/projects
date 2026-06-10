import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSidebar from "@/components/layout/StudentSidebar";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "student") redirect("/login");

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!student) redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden bg-emerald-50/30">
      <StudentSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto custom-scroll">
          <div className="lg:hidden h-16" />
          {children}
        </main>
      </div>
    </div>
  );
}