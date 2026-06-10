"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Plus, Trash2, X, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";

interface Subject {
  id: number;
  name: string;
  type: string;
  applicable_sessions: string;
}

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "compulsory",
    applicable_sessions: "both",
  });

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("subjects")
      .select("*")
      .order("name");
    setSubjects(data || []);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!form.name.trim()) return;
    setAdding(true);
    const supabase = createClient();
    await supabase.from("subjects").insert({
      name: form.name.trim(),
      type: form.type,
      applicable_sessions: form.applicable_sessions,
    });
    setForm({ name: "", type: "compulsory", applicable_sessions: "both" });
    setShowAddModal(false);
    fetchSubjects();
    setAdding(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this subject? This will also remove all related marks and attendance!")) return;
    const supabase = createClient();
    const { error } = await supabase.rpc("delete_subject", { s_id: id });
    if (error) {
      alert("Delete failed: " + error.message);
    } else {
      fetchSubjects();
    }
  };

  const getSessionLabel = (val: string) => {
    if (val === "first_year") return "1st Year Only";
    if (val === "second_year") return "2nd Year Only";
    return "Both Years";
  };

  const getSessionColor = (val: string) => {
    if (val === "first_year") return "bg-blue-50 text-blue-700 border-blue-100";
    if (val === "second_year") return "bg-purple-50 text-purple-700 border-purple-100";
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  };

  const filtered = subjects.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType ? s.type === filterType : true;
    return matchSearch && matchType;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header
        title="Subjects"
        subtitle="Manage all subjects"
        role="admin"
        userName="Administrator"
      />
      <div className="p-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex gap-3 flex-wrap">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search subjects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-64 shadow-sm"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm text-gray-600"
            >
              <option value="">All Types</option>
              <option value="compulsory">Compulsory</option>
              <option value="elective">Elective</option>
            </select>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowAddModal(true)}
            className="gradient-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-emerald"
          >
            <Plus className="w-4 h-4" />
            Add Subject
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total", value: subjects.length, color: "bg-emerald-500" },
            { label: "Compulsory", value: subjects.filter((s) => s.type === "compulsory").length, color: "bg-blue-500" },
            { label: "Elective", value: subjects.filter((s) => s.type === "elective").length, color: "bg-purple-500" },
            { label: "Both Years", value: subjects.filter((s) => s.applicable_sessions === "both").length, color: "bg-orange-500" },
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
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">All Subjects</h3>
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
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No subjects found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-emerald-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Type</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Sessions</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50">
                  {filtered.map((subject, i) => (
                    <motion.tr
                      key={subject.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-emerald-50/20 group"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-emerald-600" />
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {subject.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                          subject.type === "compulsory"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : "bg-purple-50 text-purple-700 border-purple-100"
                        }`}>
                          {subject.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                          getSessionColor(subject.applicable_sessions || "both")
                        }`}>
                          {getSessionLabel(subject.applicable_sessions || "both")}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            onClick={() => handleDelete(subject.id)}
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

      {/* Add Subject Modal */}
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
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-emerald-900">Add Subject</h2>
                  <p className="text-sm text-gray-500">Configure subject details</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Mathematics"
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Subject Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: "compulsory", label: "Compulsory", desc: "Required for all students", color: "border-blue-300 bg-blue-50" },
                      { value: "elective", label: "Elective", desc: "Optional choice subject", color: "border-purple-300 bg-purple-50" },
                    ].map((option) => (
                      <label
                        key={option.value}
                        onClick={() => setForm({ ...form, type: option.value })}
                        className={`flex flex-col p-3 rounded-xl cursor-pointer transition-all border-2 ${
                          form.type === option.value
                            ? option.color
                            : "border-gray-100 bg-gray-50 hover:bg-emerald-50"
                        }`}
                      >
                        <span className="text-sm font-semibold text-gray-900">
                          {option.label}
                        </span>
                        <span className="text-xs text-gray-500 mt-0.5">
                          {option.desc}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Applicable Sessions */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Applicable To
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "both", label: "Both Years", icon: "📚" },
                      { value: "first_year", label: "1st Year Only", icon: "1️⃣" },
                      { value: "second_year", label: "2nd Year Only", icon: "2️⃣" },
                    ].map((option) => (
                      <label
                        key={option.value}
                        onClick={() => setForm({ ...form, applicable_sessions: option.value })}
                        className={`flex flex-col items-center p-3 rounded-xl cursor-pointer transition-all border-2 text-center ${
                          form.applicable_sessions === option.value
                            ? "border-emerald-400 bg-emerald-50"
                            : "border-gray-100 bg-gray-50 hover:bg-emerald-50"
                        }`}
                      >
                        <span className="text-lg mb-1">{option.icon}</span>
                        <span className="text-xs font-semibold text-gray-700">
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAdd}
                  disabled={adding || !form.name.trim()}
                  className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald disabled:opacity-50"
                >
                  {adding ? "Adding..." : "Add Subject"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}