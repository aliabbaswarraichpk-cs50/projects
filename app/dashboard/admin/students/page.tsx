"use client";
import { createStudent } from "@/app/actions/createStudent";
import { deleteStudent } from "@/app/actions/deleteStudent";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Plus,
  Search,
  Eye,
  Trash2,
  GraduationCap,
  X,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";

interface Student {
  id: number;
  full_name: string;
  roll_number: string;
  program_id: number;
  session_id: number;
  programs?: { name: string };
  sessions?: { name: string };
}

interface Program {
  id: number;
  name: string;
}

interface Session {
  id: number;
  name: string;
}

export default function StudentsPage() {
  const { loading: authLoading } = useAuth("admin");
  const [students, setStudents] = useState<Student[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterProgram, setFilterProgram] = useState("");
  const [filterSession, setFilterSession] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [availableElectives, setAvailableElectives] = useState<any[]>([]);
  const [selectedStudentElectives, setSelectedStudentElectives] = useState<number[]>([]);
  const [isArtsProgram, setIsArtsProgram] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    roll_number: "",
    program_id: "",
    session_id: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (!authLoading) fetchAll();
  }, [authLoading]);

  const fetchAll = async () => {
    const supabase = createClient();
    const [studentsRes, programsRes, sessionsRes] = await Promise.all([
      supabase
        .from("students")
        .select("*, programs(name), sessions(name)")
        .order("id", { ascending: false }),
      supabase.from("programs").select("*"),
      supabase.from("sessions").select("*"),
    ]);
    setStudents(studentsRes.data || []);
    setPrograms(programsRes.data || []);
    setSessions(sessionsRes.data || []);
    setLoading(false);
  };

  const fetchElectivesForProgram = async (programId: string, sessionId: string) => {
    if (!programId || !sessionId) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("program_subjects")
      .select("*, subjects(id, name)")
      .eq("program_id", programId)
      .eq("session_id", sessionId)
      .eq("subject_type", "elective");
    setAvailableElectives(data || []);
  };

  const checkIfArts = (programId: string) => {
    const program = programs.find((p) => p.id === parseInt(programId));
    const name = program?.name?.toLowerCase() || "";
    return name.includes("art") || name.includes("fa");
  };
const handleAddStudent = async () => {
  if (!form.full_name || !form.roll_number || !form.program_id || !form.session_id) {
    alert("Please fill all required fields");
    return;
  }
  setAdding(true);

  try {
    await createStudent({
      full_name: form.full_name,
      roll_number: form.roll_number,
      program_id: parseInt(form.program_id),
      session_id: parseInt(form.session_id),
      email: form.email || undefined,
      password: form.password || undefined,
    });

    setForm({
      full_name: "",
      roll_number: "",
      program_id: "",
      session_id: "",
      email: "",
      password: "",
    });
    setSelectedStudentElectives([]);
    setAvailableElectives([]);
    setIsArtsProgram(false);
    setShowAddModal(false);
    fetchAll();
  } catch (err: any) {
    alert(err.message || "Something went wrong");
  }
  setAdding(false);
};
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    try {
      await deleteStudent(id);
      fetchAll();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const filtered = students.filter((s) => {
    const matchSearch =
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_number.toLowerCase().includes(search.toLowerCase());
    const matchProgram = filterProgram ? s.program_id === parseInt(filterProgram) : true;
    const matchSession = filterSession ? s.session_id === parseInt(filterSession) : true;
    return matchSearch && matchProgram && matchSession;
  });

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header
        title="Students"
        subtitle="Manage all enrolled students"
        role="admin"
        userName="Administrator"
      />

      <div className="p-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex gap-3 flex-1 flex-wrap">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or roll number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-72 shadow-sm"
              />
            </div>
            <select
              value={filterProgram}
              onChange={(e) => setFilterProgram(e.target.value)}
              className="px-3 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm text-gray-600"
            >
              <option value="">All Programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={filterSession}
              onChange={(e) => setFilterSession(e.target.value)}
              className="px-3 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm text-gray-600"
            >
              <option value="">All Sessions</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowAddModal(true)}
            className="gradient-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-emerald flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Students", value: students.length, color: "bg-emerald-500" },
            { label: "Filtered Results", value: filtered.length, color: "bg-blue-500" },
            { label: "Programs", value: programs.length, color: "bg-purple-500" },
            { label: "Sessions", value: sessions.length, color: "bg-orange-500" },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
              <div className={`w-2 h-2 ${stat.color} rounded-full mb-2`} />
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">All Students</h3>
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
              {filtered.length}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <GraduationCap className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-medium">No students found</p>
              <p className="text-sm">Add a student or adjust filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-emerald-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Roll No</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Program</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Session</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50">
                  {filtered.map((student, i) => (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-emerald-50/30 transition-colors group"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center flex-shrink-0">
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
                        <span className="text-sm font-mono bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg border border-emerald-100">
                          {student.roll_number}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-100 font-medium">
                          {student.programs?.name || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-medium">
                          {student.sessions?.name || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.a
                            href={`/dashboard/admin/students/${student.id}`}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="w-8 h-8 bg-emerald-100 hover:bg-emerald-500 rounded-lg flex items-center justify-center transition-colors group/btn"
                          >
                            <Eye className="w-4 h-4 text-emerald-600 group-hover/btn:text-white" />
                          </motion.a>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDelete(student.id)}
                            className="w-8 h-8 bg-red-50 hover:bg-red-500 rounded-lg flex items-center justify-center transition-colors group/btn"
                          >
                            <Trash2 className="w-4 h-4 text-red-500 group-hover/btn:text-white" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      {/* Add Student Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto custom-scroll"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-emerald-900">Add New Student</h2>
                  <p className="text-sm text-gray-500">Fill in the student details</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    placeholder="Enter student full name"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Roll Number */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Roll Number</label>
                  <input
                    type="text"
                    value={form.roll_number}
                    onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
                    placeholder="e.g. 2024-ICS-001"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Program */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Program</label>
                  <select
                    value={form.program_id}
                    onChange={(e) => {
                      setForm({ ...form, program_id: e.target.value, session_id: "" });
                      setIsArtsProgram(checkIfArts(e.target.value));
                      setAvailableElectives([]);
                      setSelectedStudentElectives([]);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="">Select Program</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                {/* Session */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Session</label>
                  <select
                    value={form.session_id}
                    onChange={(e) => {
                      setForm({ ...form, session_id: e.target.value });
                      if (form.program_id) {
                        fetchElectivesForProgram(form.program_id, e.target.value);
                      }
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="">Select Session</option>
                    {sessions.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Arts/FA elective selection */}
                {isArtsProgram && availableElectives.length > 0 && (
                  <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                    <p className="text-sm font-semibold text-purple-900 mb-1">
                      📚 Select Elective Subjects
                    </p>
                    <p className="text-xs text-purple-600 mb-3">
                      Arts/FA students choose their own elective subjects
                    </p>
                    <div className="space-y-2 max-h-40 overflow-y-auto custom-scroll">
                      {availableElectives.map((ps) => (
                        <label
                          key={ps.id}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all border ${
                            selectedStudentElectives.includes(ps.subjects?.id)
                              ? "bg-purple-100 border-purple-300"
                              : "bg-white border-gray-100 hover:bg-purple-50"
                          }`}
                          onClick={() => {
                            setSelectedStudentElectives((prev) =>
                              prev.includes(ps.subjects?.id)
                                ? prev.filter((id) => id !== ps.subjects?.id)
                                : [...prev, ps.subjects?.id]
                            );
                          }}
                        >
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                            selectedStudentElectives.includes(ps.subjects?.id)
                              ? "bg-purple-500 border-purple-500"
                              : "border-gray-300"
                          }`}>
                            {selectedStudentElectives.includes(ps.subjects?.id) && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <span className="text-xs font-medium text-gray-700 flex-1">
                            {ps.subjects?.name}
                          </span>
                          <span className="text-xs text-gray-400">{ps.group_name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Email <span className="text-gray-400 font-normal">(optional — for login)</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="student@gmail.com"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Password <span className="text-gray-400 font-normal">(optional — for login)</span>
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Set login password"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm hover:bg-emerald-50"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddStudent}
                  disabled={adding}
                  className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald"
                >
                  {adding ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Adding...
                    </span>
                  ) : (
                    "Add Student"
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}