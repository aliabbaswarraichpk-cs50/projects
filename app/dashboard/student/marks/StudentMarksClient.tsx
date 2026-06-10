"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, BookOpen } from "lucide-react";

interface Props {
  student: any;
  exams: any[];
  marks: any[];
  examSubjects: any[];
}

export default function StudentMarksClient({
  student,
  exams,
  marks,
  examSubjects,
}: Props) {
  const [selectedExam, setSelectedExam] = useState("");

  const filteredMarks = marks.filter(
    (m) => !selectedExam || m.exam_id === parseInt(selectedExam)
  );

  const getTotalMarks = (examId: number, subjectId: number) => {
    const es = examSubjects.find(
      (es) => es.exam_id === examId && es.subject_id === subjectId
    );
    return es?.total_marks || "—";
  };

  const getPercentage = (obtained: number, total: number) => {
    if (!total || total === 0) return null;
    return Math.round((obtained / total) * 100);
  };

  const getGrade = (percent: number | null) => {
    if (!percent) return "—";
    if (percent >= 90) return { grade: "A+", color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
    if (percent >= 80) return { grade: "A", color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
    if (percent >= 70) return { grade: "B", color: "text-blue-600 bg-blue-50 border-blue-200" };
    if (percent >= 60) return { grade: "C", color: "text-yellow-600 bg-yellow-50 border-yellow-200" };
    if (percent >= 50) return { grade: "D", color: "text-orange-600 bg-orange-50 border-orange-200" };
    return { grade: "F", color: "text-red-600 bg-red-50 border-red-200" };
  };

  const totalObtained = filteredMarks.reduce((sum, m) => sum + m.obtained_marks, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      {/* Header */}
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-emerald-100 flex items-center px-6 sticky top-0 z-40">
        <Trophy className="w-5 h-5 text-emerald-600 mr-2" />
        <h1 className="text-lg font-bold text-emerald-900">My Marks</h1>
      </div>

      <div className="p-6 space-y-6">
        {/* Exam Selector */}
        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg">
          <h3 className="font-bold text-emerald-900 mb-4">Select Exam</h3>
          {exams.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No published exams yet</p>
              <p className="text-xs mt-1">Admin needs to publish exams first</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setSelectedExam("")}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                  selectedExam === ""
                    ? "gradient-primary text-white border-transparent shadow-emerald"
                    : "bg-white text-gray-600 border-emerald-100 hover:bg-emerald-50"
                }`}
              >
                All Exams
              </button>
              {exams.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => setSelectedExam(exam.id.toString())}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                    selectedExam === exam.id.toString()
                      ? "bg-emerald-600 text-white border-transparent shadow-lg"
                      : "bg-white text-gray-600 border-emerald-100 hover:bg-emerald-50"
                  }`}
                >
                  {exam.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        {filteredMarks.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { label: "Total Obtained", value: totalObtained, color: "bg-emerald-500" },
              { label: "Subjects", value: filteredMarks.length, color: "bg-blue-500" },
              { label: "Exam", value: selectedExam ? exams.find(e => e.id === parseInt(selectedExam))?.name : "All", color: "bg-emerald-500" },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm">
                <div className={`w-2 h-2 ${stat.color} rounded-full mb-2`} />
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Marks Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-emerald-900">Marks Detail</h3>
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
              {filteredMarks.length} subjects
            </span>
          </div>

          {filteredMarks.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No marks found</p>
              <p className="text-sm">
                {exams.length === 0
                  ? "No published exams yet"
                  : "Select an exam to view marks"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-emerald-50/50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Exam</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Obtained</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Total</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">%</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Grade</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50">
                  {filteredMarks.map((mark, i) => {
                    const total = getTotalMarks(mark.exam_id, mark.subject_id);
                    const percent = typeof total === "number"
                      ? getPercentage(mark.obtained_marks, total)
                      : null;
                    const gradeInfo = getGrade(percent);

                    return (
                      <motion.tr
                        key={mark.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-emerald-50/20"
                      >
                        <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-emerald-100 rounded-lg flex items-center justify-center">
                              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                            </div>
                            <span className="text-sm font-semibold text-gray-900">
                              {mark.subjects?.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-100 font-medium">
                            {mark.exams?.name}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-lg font-bold text-emerald-700">
                            {mark.obtained_marks}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                          {total}
                        </td>
                        <td className="px-6 py-4">
                          {percent !== null ? (
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percent}%` }}
                                  transition={{ delay: 0.3, duration: 0.6 }}
                                  className={`h-full rounded-full ${
                                    percent >= 70 ? "bg-emerald-500" :
                                    percent >= 50 ? "bg-yellow-400" : "bg-red-500"
                                  }`}
                                />
                              </div>
                              <span className="text-sm font-semibold text-gray-700">
                                {percent}%
                              </span>
                            </div>
                          ) : "—"}
                        </td>
                        <td className="px-6 py-4">
                          {typeof gradeInfo === "object" ? (
                            <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${gradeInfo.color}`}>
                              {gradeInfo.grade}
                            </span>
                          ) : "—"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {mark.remarks || "—"}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}