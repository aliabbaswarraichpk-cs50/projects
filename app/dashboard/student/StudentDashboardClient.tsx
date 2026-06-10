"use client";
import Header from "@/components/layout/Header";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Trophy,
  BarChart3,
  Bell,
  CheckCircle,
  XCircle,
  BookOpen,
  GraduationCap,
} from "lucide-react";

interface Props {
  student: any;
  presentCount: number;
  absentCount: number;
  totalDays: number;
  attendancePercent: number;
  marks: any[];
  announcements: any[];
}

export default function StudentDashboardClient({
  student,
  presentCount,
  absentCount,
  totalDays,
  attendancePercent,
  marks,
  announcements,
}: Props) {
  const totalMarks = marks.reduce((sum, m) => sum + m.obtained_marks, 0);
  const uniqueSubjects = [...new Set(marks.map((m) => m.subjects?.name))];

  return (
   <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      {/* Header */}
      <Header title="Student Dashboard" role="student" userName={student?.full_name || "Student"} />

      <div className="p-6 space-y-6">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-hero rounded-3xl p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
          <div className="relative z-10">
            <span className="text-emerald-300 text-sm font-medium bg-white/10 px-3 py-1 rounded-full">
              👋 Welcome back
            </span>
            <h2 className="text-3xl font-bold text-white mt-3 mb-1">
              {student?.full_name}
            </h2>
            <p className="text-emerald-200 text-sm font-mono mb-6">
              {student?.roll_number}
            </p>
            <div className="flex gap-3 flex-wrap">
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-emerald-300 text-xs">Program</p>
                <p className="text-white font-bold">{student?.programs?.name}</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-emerald-300 text-xs">Session</p>
                <p className="text-white font-bold">{student?.sessions?.name}</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-emerald-300 text-xs">Attendance</p>
                <p className="text-white font-bold">{attendancePercent}%</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Days Present", value: presentCount, color: "bg-emerald-500", icon: CheckCircle },
            { label: "Days Absent", value: absentCount, color: "bg-red-500", icon: XCircle },
            { label: "Subjects", value: uniqueSubjects.length, color: "bg-blue-500", icon: BookOpen },
            { label: "Total Marks", value: totalMarks, color: "bg-emerald-500", icon: Trophy },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm"
            >
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "View Attendance",
              desc: "Check your attendance record",
              icon: ClipboardList,
              color: "from-emerald-500 to-emerald-600",
              href: "/dashboard/student/attendance",
            },
            {
              label: "View Marks",
              desc: "Check your exam marks",
              icon: Trophy,
              color: "from-blue-500 to-blue-600",
              href: "/dashboard/student/marks",
            },
            {
              label: "View Results",
              desc: "Check your results",
              icon: BarChart3,
              color: "from-emerald-500 to-emerald-600",
              href: "/dashboard/student/results",
            },
          ].map((action, i) => (
            <motion.a
              key={i}
              href={action.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg cursor-pointer group"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-900">{action.label}</p>
              <p className="text-sm text-gray-500 mt-1">{action.desc}</p>
              <span className="text-emerald-500 text-sm font-medium mt-3 inline-block group-hover:translate-x-1 transition-transform">
                View →
              </span>
            </motion.a>
          ))}
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg"
          >
            <div className="flex items-center gap-2 mb-6">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-emerald-900">Attendance Overview</h3>
            </div>

            {totalDays === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>No attendance records yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Circular progress */}
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-32 h-32">
                    <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#f3f4f6" strokeWidth="10" />
                      <circle
                        cx="60" cy="60" r="50"
                        fill="none"
                        stroke="#a855f7"
                        strokeWidth="10"
                        strokeDasharray={`${2 * Math.PI * 50}`}
                        strokeDashoffset={`${2 * Math.PI * 50 * (1 - attendancePercent / 100)}`}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <p className="text-2xl font-bold text-emerald-700">{attendancePercent}%</p>
                      <p className="text-xs text-gray-500">Attendance</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    { label: "Present", value: presentCount, total: totalDays, color: "bg-emerald-500" },
                    { label: "Absent", value: absentCount, total: totalDays, color: "bg-red-500" },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{item.label}</span>
                        <span className="font-bold text-gray-900">{item.value} / {item.total}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.value / item.total) * 100}%` }}
                          transition={{ delay: 0.5, duration: 0.8 }}
                          className={`h-full ${item.color} rounded-full`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Announcements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg"
          >
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-emerald-900">Announcements</h3>
            </div>

            {announcements.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>No announcements</p>
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((a, i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-3 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100"
                  >
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Bell className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-emerald-900">{a.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.content}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}