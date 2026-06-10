"use client";
import Header from "@/components/layout/Header";
import { motion } from "framer-motion";
import {
  BookOpen,
  ClipboardList,
  Trophy,
  Users,
  GraduationCap,
} from "lucide-react";

interface Props {
  teacher: any;
  teacherSubjects: any[];
}

export default function TeacherDashboardClient({
  teacher,
  teacherSubjects,
}: Props) {
  const uniqueSubjects = [
    ...new Set(teacherSubjects.map((ts) => ts.subjects?.name)),
  ];
  const uniquePrograms = [
    ...new Set(teacherSubjects.map((ts) => ts.programs?.name)),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50/30">
      {/* Header */}
     <Header title="Teacher Dashboard" role="teacher" userName={teacher?.full_name || "Teacher"} />

      <div className="p-6 space-y-6">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 rounded-3xl p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
          <div className="relative z-10">
            <span className="text-blue-300 text-sm font-medium bg-white/10 px-3 py-1 rounded-full">
              👋 Welcome back
            </span>
            <h2 className="text-3xl font-bold text-white mt-3 mb-1">
              {teacher?.full_name || "Teacher"}
            </h2>
            <p className="text-blue-200 text-sm mb-6">{teacher?.email}</p>
            <div className="flex gap-3 flex-wrap">
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-blue-300 text-xs">My Subjects</p>
                <p className="text-white text-2xl font-bold">
                  {uniqueSubjects.length}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-blue-300 text-xs">Programs</p>
                <p className="text-white text-2xl font-bold">
                  {uniquePrograms.length}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-blue-300 text-xs">Assignments</p>
                <p className="text-white text-2xl font-bold">
                  {teacherSubjects.length}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "My Students",
              desc: "View all your students",
              icon: Users,
              color: "from-emerald-500 to-emerald-600",
              href: "/dashboard/teacher/students",
            },
            {
              label: "Mark Attendance",
              desc: "Take today's attendance",
              icon: ClipboardList,
              color: "from-blue-500 to-blue-600",
              href: "/dashboard/teacher/attendance",
            },
            {
              label: "Upload Marks",
              desc: "Enter exam marks",
              icon: Trophy,
              color: "from-emerald-500 to-emerald-600",
              href: "/dashboard/teacher/marks",
            },
          ].map((action, i) => (
            <motion.a
              key={i}
              href={action.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white rounded-2xl p-6 border border-blue-100 shadow-lg cursor-pointer group"
            >
              <div
                className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}
              >
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-900">{action.label}</p>
              <p className="text-sm text-gray-500 mt-1">{action.desc}</p>
              <span className="text-blue-500 text-sm font-medium mt-3 inline-block group-hover:translate-x-1 transition-transform">
                Go →
              </span>
            </motion.a>
          ))}
        </div>

        {/* Assigned Subjects Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-blue-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-blue-50 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-blue-900">My Assigned Subjects</h3>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
              {teacherSubjects.length}
            </span>
          </div>

          {teacherSubjects.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No subjects assigned yet</p>
              <p className="text-sm">Contact admin to assign subjects</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase tracking-wider">
                      #
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase tracking-wider">
                      Subject
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase tracking-wider">
                      Program
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase tracking-wider">
                      Session
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {teacherSubjects.map((ts, i) => (
                    <motion.tr
                      key={ts.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {i + 1}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {ts.subjects?.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-medium">
                          {ts.programs?.name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-medium">
                          {ts.sessions?.name}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}