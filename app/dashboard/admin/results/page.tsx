"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";

interface Student {
  id: number;
  full_name: string;
  roll_number: string;
  programs?: { name: string };
  sessions?: { name: string };
}

interface Mark {
  obtained_marks: number;
  subjects?: { name: string };
  exams?: { name: string };
}

export default function AdminResultsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [filterProgram, setFilterProgram] = useState("");
  const [filterSession, setFilterSession] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMarks, setLoadingMarks] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const supabase = createClient();
    const [studentsRes, programsRes, sessionsRes] = await Promise.all([
      supabase.from("students").select("*, programs(name), sessions(name)").order("full_name"),
      supabase.from("programs").select("*"),
      supabase.from("sessions").select("*"),
    ]);
    setStudents(studentsRes.data || []);
    setPrograms(programsRes.data || []);
    setSessions(sessionsRes.data || []);
    setLoading(false);
  };

  const fetchMarks = async (studentId: number) => {
    setLoadingMarks(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("marks")
      .select("*, subjects(name), exams(name)")
      .eq("student_id", studentId);
    setMarks(data || []);
    setLoadingMarks(false);
  };

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    fetchMarks(student.id);
  };

  const filtered = students.filter((s) => {
    const matchSearch = s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_number.toLowerCase().includes(search.toLowerCase());
    const matchProgram = filterProgram ? s.programs?.name === filterProgram : true;
    const matchSession = filterSession ? s.sessions?.name === filterSession : true;
    return matchSearch && matchProgram && matchSession;
  });

  const totalObtained = marks.reduce((sum, m) => sum + m.obtained_marks, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Results" subtitle="View student results" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Students List */}
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden">
            <div className="px-4 py-4 border-b border-emerald-50 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 text-sm bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={filterProgram}
                  onChange={(e) => setFilterProgram(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none text-gray-600"
                >
                  <option value="">All Programs</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <select
                  value={filterSession}
                  onChange={(e) => setFilterSession(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none text-gray-600"
                >
                  <option value="">All Sessions</option>
                  {sessions.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="divide-y divide-emerald-50 max-h-[500px] overflow-y-auto custom-scroll">
              {filtered.map((student) => (
                <div
                  key={student.id}
                  onClick={() => handleSelectStudent(student)}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                    selectedStudent?.id === student.id
                      ? "bg-emerald-50 border-l-2 border-emerald-500"
                      : "hover:bg-emerald-50/50"
                  }`}
                >
                  <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">
                      {student.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{student.full_name}</p>
                    <p className="text-xs text-gray-400">{student.roll_number}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden">
            {!selectedStudent ? (
              <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
                <BarChart3 className="w-12 h-12 mb-3 opacity-30" />
                <p className="font-medium">Select a student</p>
                <p className="text-sm">to view their results</p>
              </div>
            ) : (
              <>
                <div className="px-6 py-4 border-b border-emerald-50 gradient-hero">
                  <h3 className="font-bold text-white">{selectedStudent.full_name}</h3>
                  <p className="text-emerald-200 text-sm">{selectedStudent.roll_number} • {selectedStudent.programs?.name} • {selectedStudent.sessions?.name}</p>
                </div>
                {loadingMarks ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
                  </div>
                ) : marks.length === 0 ? (
                  <div className="text-center py-20 text-gray-400">
                    <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>No marks found for this student</p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 grid grid-cols-2 gap-3">
                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                        <p className="text-xs text-emerald-600">Total Obtained</p>
                        <p className="text-2xl font-bold text-emerald-700">{totalObtained}</p>
                      </div>
                      <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                        <p className="text-xs text-blue-600">Subjects Appeared</p>
                        <p className="text-2xl font-bold text-blue-700">{marks.length}</p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-emerald-50/50">
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Exam</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Marks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-50">
                          {marks.map((mark, i) => (
                            <tr key={i} className="hover:bg-emerald-50/20">
                              <td className="px-6 py-3 text-sm text-gray-600">{mark.exams?.name}</td>
                              <td className="px-6 py-3 text-sm font-medium text-gray-900">{mark.subjects?.name}</td>
                              <td className="px-6 py-3">
                                <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                                  {mark.obtained_marks}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}