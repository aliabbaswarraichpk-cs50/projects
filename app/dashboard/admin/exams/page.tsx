"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Plus, Trash2, X, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";

interface Exam {
  id: number;
  name: string;
  session_id: number;
  exam_category: string;
  exam_sequence: number;
  start_date: string;
  end_date: string;
  is_published: boolean;
  sessions?: { name: string };
}

interface Session {
  id: number;
  name: string;
}

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    name: "",
    session_id: "",
    exam_category: "",
    exam_sequence: "",
    start_date: "",
    end_date: "",
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const supabase = createClient();
    const [examsRes, sessionsRes] = await Promise.all([
      supabase
        .from("exams")
        .select("*, sessions(name)")
        .order("exam_sequence"),
      supabase.from("sessions").select("*"),
    ]);
    setExams(examsRes.data || []);
    setSessions(sessionsRes.data || []);
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!form.name || !form.session_id || !form.exam_category) return;
    setAdding(true);
    const supabase = createClient();
    await supabase.from("exams").insert({
      name: form.name,
      session_id: parseInt(form.session_id),
      exam_category: form.exam_category,
      exam_sequence: parseInt(form.exam_sequence) || 1,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      is_published: false,
    });
    setForm({
      name: "",
      session_id: "",
      exam_category: "",
      exam_sequence: "",
      start_date: "",
      end_date: "",
    });
    setShowAddModal(false);
    fetchAll();
    setAdding(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this exam?")) return;
    const supabase = createClient();
    await supabase.from("exams").delete().eq("id", id);
    fetchAll();
  };

  const handleTogglePublish = async (id: number, current: boolean) => {
    const supabase = createClient();
    await supabase
      .from("exams")
      .update({ is_published: !current })
      .eq("id", id);
    fetchAll();
  };

  const filtered = exams.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  const categories = [
    "Monthly Test",
    "Half Book",
    "Send Up",
    "Pre Board",
    "Mid Term",
    "Final Term",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Exams" subtitle="Manage all exam schedules" />

      <div className="p-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search exams..."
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
            Add Exam
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Exams", value: exams.length, color: "bg-emerald-500" },
            { label: "Published", value: exams.filter((e) => e.is_published).length, color: "bg-blue-500" },
            { label: "Unpublished", value: exams.filter((e) => !e.is_published).length, color: "bg-orange-500" },
            { label: "Sessions", value: sessions.length, color: "bg-emerald-500" },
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
            <Calendar className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">All Exams</h3>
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
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No exams found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-emerald-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Exam</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Category</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Session</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Dates</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50">
                  {filtered.map((exam, i) => (
                    <motion.tr
                      key={exam.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-emerald-50/30 group"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <Calendar className="w-4 h-4 text-emerald-600" />
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {exam.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-100 font-medium">
                          {exam.exam_category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-medium">
                          {exam.sessions?.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        {exam.start_date ? (
                          <span>
                            {new Date(exam.start_date).toLocaleDateString()} →{" "}
                            {exam.end_date
                              ? new Date(exam.end_date).toLocaleDateString()
                              : "TBD"}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleTogglePublish(exam.id, exam.is_published)}
                          className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                            exam.is_published
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          {exam.is_published ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDelete(exam.id)}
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

      {/* Add Exam Modal */}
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
                  <h2 className="text-xl font-bold text-emerald-900">Add New Exam</h2>
                  <p className="text-sm text-gray-500">Schedule an exam</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Exam Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Monthly Test 1"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Category</label>
                  <select
                    value={form.exam_category}
                    onChange={(e) => setForm({ ...form, exam_category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Session</label>
                  <select
                    value={form.session_id}
                    onChange={(e) => setForm({ ...form, session_id: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="">Select Session</option>
                    {sessions.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">Sequence</label>
                  <input
                    type="number"
                    value={form.exam_sequence}
                    onChange={(e) => setForm({ ...form, exam_sequence: e.target.value })}
                    placeholder="e.g. 1"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-emerald-900 block mb-1.5">Start Date</label>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-emerald-900 block mb-1.5">End Date</label>
                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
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
                  onClick={handleAdd}
                  disabled={adding}
                  className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald"
                >
                  {adding ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Adding...
                    </span>
                  ) : (
                    "Add Exam"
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