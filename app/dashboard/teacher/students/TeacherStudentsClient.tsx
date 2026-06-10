"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  programs: any[];
  sessions: any[];
}

interface Student {
  id: number;
  full_name: string;
  roll_number: string;
  programs?: { name: string };
  sessions?: { name: string };
}

export default function TeacherStudentsClient({ programs, sessions }: Props) {
  const [selectedProgram, setSelectedProgram] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchStudents = async () => {
    if (!selectedProgram || !selectedSession) return;
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("students")
      .select("*, programs(name), sessions(name)")
      .eq("program_id", selectedProgram)
      .eq("session_id", selectedSession)
      .order("roll_number");
    setStudents(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedProgram, selectedSession]);

  const filtered = students.filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50/30">
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-blue-100 flex items-center px-6 sticky top-0 z-40">
        <Users className="w-5 h-5 text-blue-600 mr-2" />
        <h1 className="text-lg font-bold text-blue-900">My Students</h1>
      </div>

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-lg">
          <h3 className="font-bold text-blue-900 mb-4">Select Class</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Program</label>
              <select
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Program</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Session</label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Session</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-2xl border border-blue-100 shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-blue-50 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-blue-900">Students</h3>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              {filtered.length}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">
                {selectedProgram && selectedSession
                  ? "No students found"
                  : "Select program and session"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Roll No</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Program</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {filtered.map((student, i) => (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                              {student.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {student.full_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-1 rounded-lg border border-blue-100">
                          {student.roll_number}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-medium">
                          {student.programs?.name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-medium">
                          {student.sessions?.name}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}