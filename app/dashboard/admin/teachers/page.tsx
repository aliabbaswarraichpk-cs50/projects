"use client";
import { createTeacher } from "@/app/actions/createTeacher";
import { deleteTeacher } from "@/app/actions/deleteTeacher";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserCheck,
  Plus,
  Search,
  Trash2,
  X,
  Mail,
  GraduationCap,
  BookOpen,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";

interface Teacher {
  id: string;
  full_name: string;
  email: string;
  user_id: string;
}

interface Subject {
  id: number;
  name: string;
}

interface Program {
  id: number;
  name: string;
}

interface Session {
  id: number;
  name: string;
}

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });
  const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
  const [selectedPrograms, setSelectedPrograms] = useState<number[]>([]);
  const [selectedSessions, setSelectedSessions] = useState<number[]>([]);
  const [subjectSearch, setSubjectSearch] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const supabase = createClient();
    const [teachersRes, subjectsRes, programsRes, sessionsRes] = await Promise.all([
      supabase.from("teachers").select("*").order("full_name"),
      supabase.from("subjects").select("*").order("name"),
      supabase.from("programs").select("*").order("name"),
      supabase.from("sessions").select("*"),
    ]);
    setTeachers(teachersRes.data || []);
    setSubjects(subjectsRes.data || []);
    setPrograms(programsRes.data || []);
    setSessions(sessionsRes.data || []);
    setLoading(false);
  };

  const toggleSubject = (id: number) => {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleProgram = (id: number) => {
    setSelectedPrograms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleSession = (id: number) => {
    setSelectedSessions((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

 const handleAddTeacher = async () => {
  if (!form.full_name || !form.email || !form.password) {
    setError("All fields are required");
    return;
  }
  if (selectedSubjects.length === 0) {
    setError("Select at least one subject");
    return;
  }
  if (selectedPrograms.length === 0) {
    setError("Select at least one program");
    return;
  }
  if (selectedSessions.length === 0) {
    setError("Select at least one session");
    return;
  }

  setAdding(true);
  setError("");

  try {
    await createTeacher({
      full_name: form.full_name,
      email: form.email,
      password: form.password,
      selectedSubjects,
      selectedPrograms,
      selectedSessions,
    });

    setForm({ full_name: "", email: "", password: "" });
    setSelectedSubjects([]);
    setSelectedPrograms([]);
    setSelectedSessions([]);
    setStep(1);
    setShowAddModal(false);
    fetchAll();
  } catch (err: any) {
    setError(err.message || "Something went wrong");
  }
  setAdding(false);
};

  const handleDelete = async (id: string) => {
  if (!confirm("Delete this teacher?")) return;
  try {
    await deleteTeacher(id);
    fetchAll();
  } catch (err) {
    console.error("Delete failed:", err);
    alert("Delete failed");
  }
};
  const resetModal = () => {
    setShowAddModal(false);
    setStep(1);
    setForm({ full_name: "", email: "", password: "" });
    setSelectedSubjects([]);
    setSelectedPrograms([]);
    setSelectedSessions([]);
    setError("");
    setSubjectSearch("");
  };

  const filtered = teachers.filter(
    (t) =>
      t.full_name.toLowerCase().includes(search.toLowerCase()) ||
      t.email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredSubjects = subjects.filter((s) =>
    s.name.toLowerCase().includes(subjectSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Teachers" subtitle="Manage all faculty members" />

      <div className="p-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search teachers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-72 shadow-sm"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowAddModal(true)}
            className="gradient-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-emerald"
          >
            <Plus className="w-4 h-4" />
            Add Teacher
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mb-2" />
            <p className="text-2xl font-bold text-gray-900">{teachers.length}</p>
            <p className="text-xs text-gray-500">Total Teachers</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
            <div className="w-2 h-2 bg-blue-500 rounded-full mb-2" />
            <p className="text-2xl font-bold text-gray-900">{filtered.length}</p>
            <p className="text-xs text-gray-500">Filtered Results</p>
          </div>
        </div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">All Teachers</h3>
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
              <p className="font-medium">No teachers found</p>
              <p className="text-sm">Add a teacher to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-emerald-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Teacher</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Email</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50">
                  {filtered.map((teacher, i) => (
                    <motion.tr
                      key={teacher.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-emerald-50/30 transition-colors group"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-sm font-bold">
                              {teacher.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {teacher.full_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-sm text-gray-600">{teacher.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDelete(teacher.id)}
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

      {/* Add Teacher Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && resetModal()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="gradient-hero px-8 py-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Add New Teacher</h2>
                  <p className="text-emerald-200 text-sm mt-0.5">
                    Step {step} of 2 — {step === 1 ? "Account Details" : "Assign Subjects & Classes"}
                  </p>
                </div>
                <button
                  onClick={resetModal}
                  className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Step indicators */}
              <div className="flex px-8 pt-6 gap-2">
                {[1, 2].map((s) => (
                  <div
                    key={s}
                    className={`flex-1 h-1.5 rounded-full transition-all ${
                      s <= step ? "bg-emerald-500" : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>

              <div className="p-8">
                {/* Step 1 — Account Details */}
                {step === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-1.5">Full Name</label>
                      <input
                        type="text"
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        placeholder="Enter teacher full name"
                        className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-1.5">Email Address</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="teacher@college.edu"
                        className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-1.5">Password</label>
                      <input
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Set login password"
                        className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>

                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                        {error}
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={resetModal}
                        className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm"
                      >
                        Cancel
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          if (!form.full_name || !form.email || !form.password) {
                            setError("All fields are required");
                            return;
                          }
                          setError("");
                          setStep(2);
                        }}
                        className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald"
                      >
                        Next — Assign Subjects →
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Step 2 — Assign Subjects */}
                {step === 2 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-5"
                  >
                    {/* Subjects */}
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-2">
                        Subjects
                        <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {selectedSubjects.length} selected
                        </span>
                      </label>
                      <div className="relative mb-2">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search subjects..."
                          value={subjectSearch}
                          onChange={(e) => setSubjectSearch(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-sm bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scroll border border-emerald-100 rounded-xl p-3">
                        {filteredSubjects.map((subject) => (
                          <label
                            key={subject.id}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                              selectedSubjects.includes(subject.id)
                                ? "bg-emerald-100 border border-emerald-300"
                                : "bg-gray-50 border border-gray-100 hover:bg-emerald-50"
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                selectedSubjects.includes(subject.id)
                                  ? "bg-emerald-500 border-emerald-500"
                                  : "border-gray-300"
                              }`}
                              onClick={() => toggleSubject(subject.id)}
                            >
                              {selectedSubjects.includes(subject.id) && (
                                <Check className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <span
                              className="text-xs font-medium text-gray-700 truncate"
                              onClick={() => toggleSubject(subject.id)}
                            >
                              {subject.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Programs */}
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-2">
                        Programs
                        <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {selectedPrograms.length} selected
                        </span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {programs.map((program) => (
                          <label
                            key={program.id}
                            onClick={() => toggleProgram(program.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition-all border ${
                              selectedPrograms.includes(program.id)
                                ? "bg-emerald-100 border-emerald-300"
                                : "bg-gray-50 border-gray-100 hover:bg-emerald-50"
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                                selectedPrograms.includes(program.id)
                                  ? "bg-emerald-500 border-emerald-500"
                                  : "border-gray-300"
                              }`}
                            >
                              {selectedPrograms.includes(program.id) && (
                                <Check className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <span className="text-xs font-medium text-gray-700 truncate">
                              {program.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Sessions */}
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-2">
                        Sessions
                        <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {selectedSessions.length} selected
                        </span>
                      </label>
                      <div className="flex gap-3">
                        {sessions.map((session) => (
                          <label
                            key={session.id}
                            onClick={() => toggleSession(session.id)}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl cursor-pointer transition-all border flex-1 ${
                              selectedSessions.includes(session.id)
                                ? "bg-emerald-100 border-emerald-300"
                                : "bg-gray-50 border-gray-100 hover:bg-emerald-50"
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                                selectedSessions.includes(session.id)
                                  ? "bg-emerald-500 border-emerald-500"
                                  : "border-gray-300"
                              }`}
                            >
                              {selectedSessions.includes(session.id) && (
                                <Check className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                              {session.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                        {error}
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => { setStep(1); setError(""); }}
                        className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm"
                      >
                        ← Back
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAddTeacher}
                        disabled={adding}
                        className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald"
                      >
                        {adding ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Creating...
                          </span>
                        ) : (
                          "Create Teacher Account"
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}