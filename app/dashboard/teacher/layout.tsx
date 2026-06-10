import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TeacherSidebar from "@/components/layout/TeacherSidebar";

export default async function TeacherLayout({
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

  if (!profile || profile.role !== "teacher") redirect("/login");

  const { data: teacher } = await supabase
    .from("teachers")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (!teacher) redirect("/login");

  return (
    <div className="flex h-screen overflow-hidden bg-emerald-50/30">
      <TeacherSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto custom-scroll">
          <div className="lg:hidden h-16" />
          {children}
        </main>
      </div>
    </div>
  );
}