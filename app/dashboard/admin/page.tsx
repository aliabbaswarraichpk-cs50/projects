"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  TrendingUp,
  Calendar,
  Award,
  UserCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import StatsCard from "@/components/dashboard/StatsCard";
import Header from "@/components/layout/Header";

interface Stats {
  students: number;
  programs: number;
  subjects: number;
  teachers: number;
  exams: number;
  attendance: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    students: 0,
    programs: 0,
    subjects: 0,
    teachers: 0,
    exams: 0,
    attendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const supabase = createClient();

    const [students, programs, subjects, teachers, exams, attendance] =
      await Promise.all([
        supabase.from("students").select("*", { count: "exact", head: true }),
        supabase.from("programs").select("*", { count: "exact", head: true }),
        supabase.from("subjects").select("*", { count: "exact", head: true }),
        supabase.from("teachers").select("*", { count: "exact", head: true }),
        supabase.from("exams").select("*", { count: "exact", head: true }),
        supabase.from("attendance").select("*", { count: "exact", head: true }),
      ]);

    setStats({
      students: students.count || 0,
      programs: programs.count || 0,
      subjects: subjects.count || 0,
      teachers: teachers.count || 0,
      exams: exams.count || 0,
      attendance: attendance.count || 0,
    });
    setLoading(false);
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Admin Dashboard" subtitle={today} role="admin" userName="Administrator" />

      <div className="p-6 space-y-8">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-hero rounded-3xl p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-1/2 w-48 h-48 bg-white/5 rounded-full translate-y-24" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-emerald-300 text-sm font-medium bg-white/10 px-3 py-1 rounded-full">
                👋 Welcome back
              </span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Administrator
            </h2>
            <p className="text-emerald-200 text-sm max-w-md">
              Here's what's happening at your college today. All systems are running smoothly.
            </p>
            <div className="flex items-center gap-4 mt-6 flex-wrap">
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-emerald-300 text-xs">Total Students</p>
                <p className="text-white text-2xl font-bold">{stats.students}</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-emerald-300 text-xs">Active Programs</p>
                <p className="text-white text-2xl font-bold">{stats.programs}</p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-emerald-300 text-xs">Total Exams</p>
                <p className="text-white text-2xl font-bold">{stats.exams}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div>
          <h3 className="text-lg font-bold text-emerald-900 mb-4">Overview</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Students"
              value={loading ? "..." : stats.students}
              subtitle="Enrolled students"
              icon={Users}
              color="emerald"
              delay={0.1}
            />
            <StatsCard
              title="Teachers"
              value={loading ? "..." : stats.teachers}
              subtitle="Active faculty"
              icon={UserCheck}
              color="blue"
              delay={0.2}
            />
            <StatsCard
              title="Programs"
              value={loading ? "..." : stats.programs}
              subtitle="Academic programs"
              icon={GraduationCap}
              color="emerald"
              delay={0.3}
            />
            <StatsCard
              title="Subjects"
              value={loading ? "..." : stats.subjects}
              subtitle="Total subjects"
              icon={BookOpen}
              color="orange"
              delay={0.4}
            />
          </div>
        </div>

        {/* Second Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg col-span-1"
          >
            <h3 className="text-base font-bold text-emerald-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-2">
              {[
                { label: "Add New Student", icon: Users, color: "bg-emerald-500", href: "/dashboard/admin/students" },
                { label: "Schedule Exam", icon: Calendar, color: "bg-blue-500", href: "/dashboard/admin/exams" },
                { label: "Upload Marks", icon: Award, color: "bg-emerald-500", href: "/dashboard/admin/marks" },
                { label: "Take Attendance", icon: ClipboardList, color: "bg-orange-500", href: "/dashboard/admin/attendance" },
                { label: "View Results", icon: TrendingUp, color: "bg-pink-500", href: "/dashboard/admin/results" },
              ].map((action, i) => (
                <motion.a
                  key={i}
                  href={action.href}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-50 transition-colors group cursor-pointer"
                >
                  <div className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <action.icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">
                    {action.label}
                  </span>
                  <span className="ml-auto text-gray-300 group-hover:text-emerald-400 text-lg">→</span>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* System Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg col-span-2"
          >
            <h3 className="text-base font-bold text-emerald-900 mb-4">
              System Overview
            </h3>
            <div className="space-y-4">
              {[
                { label: "Students Enrolled", value: stats.students, max: 500, color: "bg-emerald-500" },
                { label: "Attendance Records", value: stats.attendance, max: 1000, color: "bg-blue-500" },
                { label: "Exams Scheduled", value: stats.exams, max: 20, color: "bg-emerald-500" },
                { label: "Subjects Active", value: stats.subjects, max: 30, color: "bg-orange-500" },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600 font-medium">{item.label}</span>
                    <span className="text-emerald-700 font-bold">{item.value}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((item.value / item.max) * 100, 100)}%` }}
                      transition={{ delay: 0.5 + i * 0.1, duration: 0.8 }}
                      className={`h-full ${item.color} rounded-full`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}