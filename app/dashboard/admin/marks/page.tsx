"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/layout/Header";

interface Mark {
  id: number;
  obtained_marks: number;
  remarks: string;
  students?: { full_name: string; roll_number: string };
  subjects?: { name: string };
  exams?: { name: string };
}

export default function AdminMarksPage() {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchMarks(); }, []);

  const fetchMarks = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("marks")
      .select("*, students(full_name, roll_number), subjects(name), exams(name)")
      .order("id", { ascending: false });
    setMarks(data || []);
    setLoading(false);
  };

  const filtered = marks.filter((m) =>
    m.students?.full_name.toLowerCase().includes(search.toLowerCase()) ||
    m.students?.roll_number.toLowerCase().includes(search.toLowerCase()) ||
    m.subjects?.name.toLowerCase().includes(search.toLowerCase()) ||
    m.exams?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Marks" subtitle="View all student marks" />
      <div className="p-6 space-y-6">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by student, subject, exam..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2.5 text-sm bg-white border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full shadow-sm"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">All Marks</h3>
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">{filtered.length}</span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No marks records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-emerald-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Exam</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Marks</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50">
                  {filtered.map((mark, i) => (
                    <motion.tr
                      key={mark.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-emerald-50/20"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                              {mark.students?.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{mark.students?.full_name}</p>
                            <p className="text-xs text-gray-400 font-mono">{mark.students?.roll_number}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-100 font-medium">
                          {mark.exams?.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{mark.subjects?.name}</td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                          {mark.obtained_marks}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{mark.remarks || "—"}</td>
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