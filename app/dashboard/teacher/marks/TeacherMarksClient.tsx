"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  teacher: any;
  teacherSubjects: any[];
  exams: any[];
}

interface Student {
  id: number;
  full_name: string;
  roll_number: string;
}

interface MarksRecord {
  student_id: number;
  obtained_marks: string;
  remarks: string;
}

export default function TeacherMarksClient({
  teacher,
  teacherSubjects,
  exams,
}: Props) {
  const [selectedProgram, setSelectedProgram] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedExam, setSelectedExam] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<Record<number, MarksRecord>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const uniquePrograms = Array.from(
    new Map(
      teacherSubjects.map((ts) => [ts.programs?.id, ts.programs])
    ).values()
  );

  const uniqueSessions = Array.from(
    new Map(
      teacherSubjects.map((ts) => [ts.sessions?.id, ts.sessions])
    ).values()
  );

  const filteredSubjects = teacherSubjects.filter(
    (ts) =>
      (selectedProgram === "" || ts.programs?.id === parseInt(selectedProgram)) &&
      (selectedSession === "" || ts.sessions?.id === parseInt(selectedSession))
  );

  const fetchStudents = async () => {
    if (!selectedProgram || !selectedSession) return;
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("students")
      .select("id, full_name, roll_number")
      .eq("program_id", selectedProgram)
      .eq("session_id", selectedSession)
      .order("roll_number");

    setStudents(data || []);
    const initial: Record<number, MarksRecord> = {};
    data?.forEach((s) => {
      initial[s.id] = { student_id: s.id, obtained_marks: "", remarks: "" };
    });
    setMarks(initial);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedProgram, selectedSession]);

  const handleSave = async () => {
    if (!selectedExam || !selectedSubject || students.length === 0) return;
    setSaving(true);
    const supabase = createClient();

    if (totalMarks) {
      await supabase.from("exam_subjects").upsert(
        [
          {
            exam_id: parseInt(selectedExam),
            program_id: parseInt(selectedProgram),
            subject_id: parseInt(selectedSubject),
            total_marks: parseInt(totalMarks),
          },
        ],
        { onConflict: "exam_id,program_id,subject_id" }
      );
    }

    const records = Object.values(marks)
      .filter((m) => m.obtained_marks !== "")
      .map((m) => ({
        student_id: m.student_id,
        exam_id: parseInt(selectedExam),
        subject_id: parseInt(selectedSubject),
        obtained_marks: parseFloat(m.obtained_marks),
        remarks: m.remarks,
      }));

    await supabase
      .from("marks")
      .upsert(records, { onConflict: "student_id,exam_id,subject_id" });

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50/30">
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-blue-100 flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-blue-900">Upload Marks</h1>
        </div>
        {saved && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-medium"
          >
            ✅ Marks saved!
          </motion.span>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-lg">
          <h3 className="font-bold text-blue-900 mb-4">Select Class & Exam</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Program</label>
              <select
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Program</option>
                {uniquePrograms.map((p: any) => (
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
                {uniqueSessions.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Subject</option>
                {filteredSubjects.map((ts: any, index: number) => (
  <option key={`${ts.id}-${index}`} value={ts.subjects?.id}>
    {ts.subjects?.name}
  </option>
))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Exam</label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Exam</option>
                {exams.map((e: any) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">Total Marks</label>
              <input
                type="number"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                placeholder="e.g. 100"
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Marks Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : students.length > 0 ? (
          <div className="bg-white rounded-2xl border border-blue-100 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-blue-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-blue-900">Enter Marks</h3>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  {students.length} students
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving || !selectedExam || !selectedSubject}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-semibold"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Marks"}
              </motion.button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Roll No</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">
                      Marks {totalMarks ? `/ ${totalMarks}` : ""}
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-blue-700 uppercase">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {students.map((student, i) => (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-blue-50/20"
                    >
                      <td className="px-6 py-3 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                              {student.full_name.charAt(0)}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {student.full_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-1 rounded-lg">
                          {student.roll_number}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <input
                          type="number"
                          value={marks[student.id]?.obtained_marks || ""}
                          onChange={(e) =>
                            setMarks((prev) => ({
                              ...prev,
                              [student.id]: {
                                ...prev[student.id],
                                obtained_marks: e.target.value,
                              },
                            }))
                          }
                          placeholder="0"
                          min="0"
                          max={totalMarks || undefined}
                          className="w-24 px-3 py-1.5 text-sm rounded-lg border border-blue-100 bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-center font-bold"
                        />
                      </td>
                      <td className="px-6 py-3">
                        <input
                          type="text"
                          value={marks[student.id]?.remarks || ""}
                          onChange={(e) =>
                            setMarks((prev) => ({
                              ...prev,
                              [student.id]: {
                                ...prev[student.id],
                                remarks: e.target.value,
                              },
                            }))
                          }
                          placeholder="Optional"
                          className="w-36 px-3 py-1.5 text-sm rounded-lg border border-blue-100 bg-blue-50/50 focus:outline-none focus:ring-1 focus:ring-blue-400"
                        />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-blue-50 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving || !selectedExam || !selectedSubject}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-sm font-semibold"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save All Marks"}
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">
              {selectedProgram && selectedSession
                ? "No students found"
                : "Select program, session, subject and exam"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}