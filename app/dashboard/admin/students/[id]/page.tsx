"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  User,
  BookOpen,
  ClipboardList,
  Trophy,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";

interface Student {
  id: number;
  full_name: string;
  roll_number: string;
  programs?: { name: string };
  sessions?: { name: string };
}

interface Attendance {
  id: number;
  attendance_date: string;
  status: string;
  remarks: string;
}

interface Mark {
  id: number;
  obtained_marks: number;
  remarks: string;
  subjects?: { name: string };
  exams?: { name: string };
}

export default function StudentDetailPage() {
  const { loading: authLoading } = useAuth("admin");
  const params = useParams();
  const id = params.id as string;

  const [student, setStudent] = useState<Student | null>(null);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [activeTab, setActiveTab] = useState<"attendance" | "marks">("attendance");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) fetchStudent();
  }, [authLoading, id]);

  const fetchStudent = async () => {
    const supabase = createClient();
    const [studentRes, attendanceRes, marksRes] = await Promise.all([
      supabase
        .from("students")
        .select("*, programs(name), sessions(name)")
        .eq("id", id)
        .single(),
      supabase
        .from("attendance")
        .select("*")
        .eq("student_id", id)
        .order("attendance_date", { ascending: false }),
      supabase
        .from("marks")
        .select("*, subjects(name), exams(name)")
        .eq("student_id", id),
    ]);

    setStudent(studentRes.data);
    setAttendance(attendanceRes.data || []);
    setMarks(marksRes.data || []);
    setLoading(false);
  };

  const presentCount = attendance.filter((a) => a.status === "Present").length;
  const absentCount = attendance.filter((a) => a.status === "Absent").length;
  const leaveCount = attendance.filter((a) => a.status === "Leave").length;
  const attendancePercent =
    attendance.length > 0
      ? Math.round((presentCount / attendance.length) * 100)
      : 0;

  if (authLoading || loading) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <p className="text-gray-500">Student not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Student Profile" subtitle={student.full_name} />

      <div className="p-6 space-y-6">
        {/* Back Button */}
        <motion.a
          href="/dashboard/admin/students"
          whileHover={{ x: -4 }}
          className="inline-flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-800 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Students
        </motion.a>

        {/* Student Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-hero rounded-3xl p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="relative z-10 flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center border border-white/20 flex-shrink-0">
              <span className="text-white text-3xl font-bold">
                {student.full_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {student.full_name}
              </h2>
              <p className="text-emerald-200 text-sm font-mono mb-3">
                {student.roll_number}
              </p>
              <div className="flex gap-3">
                <span className="text-xs bg-white/15 text-white px-3 py-1 rounded-full border border-white/20">
                  {student.programs?.name}
                </span>
                <span className="text-xs bg-white/15 text-white px-3 py-1 rounded-full border border-white/20">
                  {student.sessions?.name}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Attendance Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Present", value: presentCount, color: "bg-emerald-500", icon: CheckCircle },
            { label: "Absent", value: absentCount, color: "bg-red-500", icon: XCircle },
            { label: "Leave", value: leaveCount, color: "bg-orange-500", icon: Clock },
            { label: "Attendance %", value: `${attendancePercent}%`, color: "bg-blue-500", icon: User },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm"
            >
              <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mb-2`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden">
          <div className="flex border-b border-emerald-100">
            {[
              { key: "attendance", label: "Attendance Record", icon: ClipboardList },
              { key: "marks", label: "Marks Record", icon: Trophy },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? "text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/50"
                    : "text-gray-500 hover:text-emerald-600"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Attendance Tab */}
            {activeTab === "attendance" && (
              <div>
                {attendance.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>No attendance records yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-emerald-50/50">
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Date</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Status</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-50">
                        {attendance.map((a, i) => (
                          <tr key={a.id} className="hover:bg-emerald-50/20">
                            <td className="px-4 py-3 text-sm text-gray-400">{i + 1}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">
                              {new Date(a.attendance_date).toLocaleDateString("en-US", {
                                weekday: "short",
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                                a.status === "Present"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : a.status === "Absent"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-orange-100 text-orange-700"
                              }`}>
                                {a.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {a.remarks || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Marks Tab */}
            {activeTab === "marks" && (
              <div>
                {marks.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>No marks records yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-emerald-50/50">
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Exam</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Marks</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-emerald-700 uppercase">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-50">
                        {marks.map((m, i) => (
                          <tr key={m.id} className="hover:bg-emerald-50/20">
                            <td className="px-4 py-3 text-sm text-gray-400">{i + 1}</td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-700">
                              {m.exams?.name || "—"}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700">
                              {m.subjects?.name || "—"}
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                                {m.obtained_marks}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {m.remarks || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}