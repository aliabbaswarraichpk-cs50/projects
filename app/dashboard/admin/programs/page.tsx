"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Plus, Trash2, X, Search, BookOpen, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";

interface Program {
  id: number;
  name: string;
}
interface Subject {
  id: number;
  name: string;
  type: string;
  applicable_sessions?: string;
}

interface Session {
  id: number;
  name: string;
}

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [selectedElectives, setSelectedElectives] = useState<{
    subjectId: number;
    groupName: string;
  }[]>([]);
  const [selectedSessions, setSelectedSessions] = useState<number[]>([]);
  const [subjectSearch, setSubjectSearch] = useState("");
  const [expandedProgram, setExpandedProgram] = useState<number | null>(null);
  const [programSubjects, setProgramSubjects] = useState<any[]>([]);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const supabase = createClient();
    const [programsRes, subjectsRes, sessionsRes] = await Promise.all([
      supabase.from("programs").select("*").order("name"),
      supabase.from("subjects").select("*").order("name"),
      supabase.from("sessions").select("id, name"),
    ]);
    setPrograms(programsRes.data || []);
    setSubjects(subjectsRes.data || []);
    setSessions(sessionsRes.data || []);
    setLoading(false);
  };

  const fetchProgramSubjects = async (programId: number) => {
    const supabase = createClient();
    const { data } = await supabase
      .from("program_subjects")
      .select("*, subjects(name, type), sessions(name)")
      .eq("program_id", programId);
    setProgramSubjects(data || []);
  };

  const toggleElective = (subjectId: number, groupName: string) => {
    setSelectedElectives((prev) => {
      const exists = prev.find((e) => e.subjectId === subjectId);
      if (exists) return prev.filter((e) => e.subjectId !== subjectId);
      return [...prev, { subjectId, groupName }];
    });
  };

  const toggleSession = (id: number) => {
    setSelectedSessions((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleAdd = async () => {
    if (!name.trim()) {
      alert("Please enter a program name");
      return;
    }
    if (selectedSessions.length === 0) {
      alert("Please select at least one session");
      return;
    }
    setAdding(true);
    const supabase = createClient();

    // Create program
    const { data: program, error: programError } = await supabase
      .from("programs")
      .insert({ name: name.trim() })
      .select()
      .single();

    if (programError || !program) {
      alert("Failed to create program: " + programError?.message);
      setAdding(false);
      return;
    }

    const compulsorySubjects = subjects.filter((s) => s.type === "compulsory");
    const records: any[] = [];

    for (const sessionId of selectedSessions) {
      // Add compulsory subjects
for (const subject of compulsorySubjects) {
  // Get session name to check applicability
  const session = sessions.find((s) => s.id === sessionId);
  const sessionName = session?.name?.toLowerCase() || "";
  const applicable = subject.applicable_sessions || "both";

  // Skip if subject is not applicable to this session
  if (applicable === "first_year" && !sessionName.includes("first")) continue;
  if (applicable === "second_year" && !sessionName.includes("second")) continue;

  records.push({
    program_id: program.id,
    session_id: sessionId,
    subject_id: subject.id,
    group_name: "Compulsory",
    subject_type: "compulsory",
  });
}

      // Add selected electives
      for (const elective of selectedElectives) {
        records.push({
          program_id: program.id,
          session_id: sessionId,
          subject_id: elective.subjectId,
          group_name: elective.groupName || "Elective",
          subject_type: "elective",
        });
      }
    }

    if (records.length > 0) {
      const { error: psError } = await supabase
        .from("program_subjects")
        .insert(records);
      if (psError) {
        console.error("Program subjects error:", psError);
      }
    }

    setName("");
    setSelectedElectives([]);
    setSelectedSessions([]);
    setStep(1);
    setShowAddModal(false);
    fetchAll();
    setAdding(false);
  };

  // ✅ FIX 1: Use RPC function for safe cascade delete
  const handleDelete = async (id: number) => {
    if (!confirm("Delete this program? This will also remove ALL students, marks and attendance in this program!")) return;
    const supabase = createClient();

    const { error } = await supabase.rpc("delete_program", { p_id: id });

    if (error) {
      console.error("Delete error:", error);
      alert("Delete failed: " + error.message);
    } else {
      if (expandedProgram === id) setExpandedProgram(null);
      fetchAll();
    }
  };

  const resetModal = () => {
    setShowAddModal(false);
    setStep(1);
    setName("");
    setSelectedElectives([]);
    setSelectedSessions([]);
    setSubjectSearch("");
  };

  const electiveSubjects = subjects.filter((s) => s.type === "elective");
  const compulsorySubjects = subjects.filter((s) => s.type === "compulsory");
  const filteredElectives = electiveSubjects.filter((s) =>
    s.name.toLowerCase().includes(subjectSearch.toLowerCase())
  );
  const filtered = programs.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header
        title="Programs"
        subtitle="Manage academic programs"
        role="admin"
        userName="Administrator"
      />
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search programs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-64 shadow-sm"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowAddModal(true)}
            className="gradient-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-emerald"
          >
            <Plus className="w-4 h-4" />
            Add Program
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Programs", value: programs.length, color: "bg-emerald-500" },
            { label: "Compulsory Subjects", value: compulsorySubjects.length, color: "bg-blue-500" },
            { label: "Elective Subjects", value: electiveSubjects.length, color: "bg-purple-500" },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
              <div className={`w-2 h-2 ${stat.color} rounded-full mb-2`} />
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Programs List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">All Programs</h3>
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
              {filtered.length}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No programs found</p>
              <p className="text-sm">Add a program to get started</p>
            </div>
          ) : (
            <div className="divide-y divide-emerald-50">
              {filtered.map((program, i) => (
                <div key={program.id}>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center justify-between px-6 py-4 hover:bg-emerald-50/20 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900">
                        {program.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (expandedProgram === program.id) {
                            setExpandedProgram(null);
                          } else {
                            setExpandedProgram(program.id);
                            fetchProgramSubjects(program.id);
                          }
                        }}
                        className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors font-medium"
                      >
                        {expandedProgram === program.id ? "Hide" : "View Subjects"}
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        onClick={() => handleDelete(program.id)}
                        className="w-8 h-8 bg-red-50 hover:bg-red-500 rounded-lg flex items-center justify-center transition-colors group/btn opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-500 group-hover/btn:text-white" />
                      </motion.button>
                    </div>
                  </motion.div>

                  {/* Expanded subjects */}
                  <AnimatePresence>
                    {expandedProgram === program.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-emerald-50/30 px-6 py-4 border-t border-emerald-50"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <BookOpen className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-sm font-bold text-emerald-900">
                            Assigned Subjects
                          </h4>
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                            {programSubjects.length}
                          </span>
                        </div>
                        {programSubjects.length === 0 ? (
                          <p className="text-sm text-gray-400">No subjects assigned yet</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {programSubjects.map((ps) => (
                              <div
                                key={ps.id}
                                className={`text-xs px-3 py-2 rounded-lg border font-medium ${
                                  ps.subject_type === "compulsory"
                                    ? "bg-blue-50 text-blue-700 border-blue-100"
                                    : "bg-purple-50 text-purple-700 border-purple-100"
                                }`}
                              >
                                <p>{ps.subjects?.name}</p>
                                <p className="text-[10px] opacity-70 mt-0.5">
                                  {ps.group_name} • {ps.sessions?.name}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Add Program Modal */}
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
              className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="gradient-hero px-8 py-6 flex-shrink-0">
                <h2 className="text-xl font-bold text-white">Add New Program</h2>
                <p className="text-emerald-200 text-sm mt-0.5">
                  Step {step} of 3 —{" "}
                  {step === 1
                    ? "Program Name"
                    : step === 2
                    ? "Select Sessions"
                    : "Select Elective Subjects"}
                </p>
                <div className="flex gap-2 mt-4">
                  {[1, 2, 3].map((s) => (
                    <div
                      key={s}
                      className={`flex-1 h-1.5 rounded-full transition-all ${
                        s <= step ? "bg-white" : "bg-white/30"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="p-8 overflow-y-auto custom-scroll flex-1">
                {/* Step 1 — Program Name */}
                {step === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                        Program Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. ICS, Pre Medical, FA"
                        onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)}
                        className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>

                    {compulsorySubjects.length > 0 && (
                      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <p className="text-xs font-semibold text-blue-700 mb-2">
                          ✅ These compulsory subjects will be auto-added:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {compulsorySubjects.map((s) => (
                            <span
                              key={s.id}
                              className="text-xs bg-white text-blue-700 px-2 py-1 rounded-lg border border-blue-100"
                            >
                              {s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {compulsorySubjects.length === 0 && (
                      <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                        <p className="text-xs text-orange-700">
                          ⚠️ No compulsory subjects found. Add compulsory subjects in the Subjects section first.
                        </p>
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
                        onClick={() => { if (!name.trim()) return; setStep(2); }}
                        className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald"
                      >
                        Next →
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Step 2 — Sessions */}
                {step === 2 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-2">
                        Select Sessions
                        <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {selectedSessions.length} selected
                        </span>
                      </label>

                      {sessions.length === 0 ? (
                        <div className="text-center py-6 bg-gray-50 rounded-xl text-gray-400">
                          <p className="text-sm">No sessions found</p>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {sessions.map((session) => (
                            <label
                              key={session.id}
                              onClick={() => toggleSession(session.id)}
                              className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all border ${
                                selectedSessions.includes(session.id)
                                  ? "bg-emerald-100 border-emerald-300"
                                  : "bg-gray-50 border-gray-100 hover:bg-emerald-50"
                              }`}
                            >
                              <div
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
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
                      )}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => setStep(1)}
                        className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm"
                      >
                        ← Back
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => { if (selectedSessions.length === 0) return; setStep(3); }}
                        disabled={selectedSessions.length === 0}
                        className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald disabled:opacity-50"
                      >
                        Next →
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3 — Elective Subjects */}
                {step === 3 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-sm font-medium text-emerald-900 block mb-2">
                        Select Elective Subjects
                        <span className="ml-2 text-xs text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {selectedElectives.length} selected
                        </span>
                      </label>
                      <p className="text-xs text-gray-500 mb-3">
                        Optional — skip if no electives for this program
                      </p>

                      <div className="relative mb-3">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search electives..."
                          value={subjectSearch}
                          onChange={(e) => setSubjectSearch(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-sm bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      {electiveSubjects.length === 0 ? (
                        <div className="text-center py-6 text-gray-400 bg-gray-50 rounded-xl">
                          <p className="text-sm">No elective subjects found</p>
                          <p className="text-xs mt-1">
                            Add elective subjects in Subjects section first
                          </p>
                        </div>
                      ) : (
                        <div className="max-h-48 overflow-y-auto custom-scroll border border-emerald-100 rounded-xl p-2 space-y-1">
                          {filteredElectives.map((subject) => {
                            const isSelected = selectedElectives.some(
                              (e) => e.subjectId === subject.id
                            );
                            const electiveData = selectedElectives.find(
                              (e) => e.subjectId === subject.id
                            );
                            return (
                              <div
                                key={subject.id}
                                className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
                                  isSelected
                                    ? "bg-emerald-50 border border-emerald-200"
                                    : "hover:bg-gray-50"
                                }`}
                              >
                                <div
                                  className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 cursor-pointer ${
                                    isSelected
                                      ? "bg-emerald-500 border-emerald-500"
                                      : "border-gray-300"
                                  }`}
                                  onClick={() =>
                                    toggleElective(
                                      subject.id,
                                      electiveData?.groupName || "Elective"
                                    )
                                  }
                                >
                                  {isSelected && (
                                    <Check className="w-3 h-3 text-white" />
                                  )}
                                </div>
                                <span
                                  className="text-xs font-medium text-gray-700 flex-1 cursor-pointer"
                                  onClick={() =>
                                    toggleElective(
                                      subject.id,
                                      electiveData?.groupName || "Elective"
                                    )
                                  }
                                >
                                  {subject.name}
                                </span>
                                {isSelected && (
                                  <input
                                    type="text"
                                    placeholder="Group name"
                                    value={electiveData?.groupName || ""}
                                    onChange={(e) => {
                                      setSelectedElectives((prev) =>
                                        prev.map((el) =>
                                          el.subjectId === subject.id
                                            ? { ...el, groupName: e.target.value }
                                            : el
                                        )
                                      );
                                    }}
                                    className="w-28 px-2 py-1 text-xs rounded-lg border border-emerald-100 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-400"
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => setStep(2)}
                        className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm"
                      >
                        ← Back
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAdd}
                        disabled={adding}
                        className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald disabled:opacity-50"
                      >
                        {adding ? (
                          <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Creating...
                          </span>
                        ) : (
                          "Create Program ✓"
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