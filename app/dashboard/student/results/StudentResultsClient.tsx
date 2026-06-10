"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Trophy, BookOpen, Award } from "lucide-react";

interface Props {
  student: any;
  exams: any[];
  marks: any[];
  examSubjects: any[];
}

export default function StudentResultsClient({
  student,
  exams,
  marks,
  examSubjects,
}: Props) {
  const [selectedExam, setSelectedExam] = useState(
    exams.length > 0 ? exams[0].id.toString() : ""
  );

  const examMarks = marks.filter(
    (m) => selectedExam && m.exam_id === parseInt(selectedExam)
  );

  const getTotalMarks = (examId: number, subjectId: number) => {
    const es = examSubjects.find(
      (es) => es.exam_id === examId && es.subject_id === subjectId
    );
    return es?.total_marks || 0;
  };

  const totalObtained = examMarks.reduce((sum, m) => sum + m.obtained_marks, 0);
  const totalPossible = examMarks.reduce((sum, m) => {
    const total = getTotalMarks(m.exam_id, m.subject_id);
    return sum + (typeof total === "number" ? total : 0);
  }, 0);

  const overallPercent = totalPossible > 0
    ? Math.round((totalObtained / totalPossible) * 100)
    : 0;

  const getGrade = (percent: number) => {
    if (percent >= 90) return { grade: "A+", label: "Excellent", color: "text-emerald-600" };
    if (percent >= 80) return { grade: "A", label: "Very Good", color: "text-emerald-600" };
    if (percent >= 70) return { grade: "B", label: "Good", color: "text-blue-600" };
    if (percent >= 60) return { grade: "C", label: "Average", color: "text-yellow-600" };
    if (percent >= 50) return { grade: "D", label: "Pass", color: "text-orange-600" };
    return { grade: "F", label: "Fail", color: "text-red-600" };
  };

  const overallGrade = getGrade(overallPercent);
  const selectedExamData = exams.find((e) => e.id === parseInt(selectedExam));

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      {/* Header */}
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-emerald-100 flex items-center px-6 sticky top-0 z-40">
        <BarChart3 className="w-5 h-5 text-emerald-600 mr-2" />
        <h1 className="text-lg font-bold text-emerald-900">My Results</h1>
      </div>

      <div className="p-6 space-y-6">
        {exams.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No published results yet</p>
            <p className="text-sm mt-1">Admin needs to publish exams first</p>
          </div>
        ) : (
          <>
            {/* Exam Selector */}
            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg">
              <h3 className="font-bold text-emerald-900 mb-4">Select Exam</h3>
              <div className="flex flex-wrap gap-3">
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
            </div>

            {/* Result Card */}
            {selectedExam && (
              <>
                <motion.div
                  key={selectedExam}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 rounded-3xl p-8 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
                  <div className="relative z-10">
                    <p className="text-emerald-300 text-sm mb-2">{selectedExamData?.name} Result</p>
                    <h2 className="text-2xl font-bold text-white mb-1">{student.full_name}</h2>
                    <p className="text-emerald-200 text-sm font-mono mb-6">{student.roll_number} • {student.programs?.name}</p>

                    <div className="flex gap-4 flex-wrap">
                      <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 border border-white/10 text-center">
                        <p className="text-emerald-300 text-xs">Total Obtained</p>
                        <p className="text-white text-3xl font-bold">{totalObtained}</p>
                        <p className="text-emerald-200 text-xs">out of {totalPossible}</p>
                      </div>
                      <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 border border-white/10 text-center">
                        <p className="text-emerald-300 text-xs">Percentage</p>
                        <p className="text-white text-3xl font-bold">{overallPercent}%</p>
                      </div>
                      <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 border border-white/10 text-center">
                        <p className="text-emerald-300 text-xs">Grade</p>
                        <p className="text-white text-3xl font-bold">{overallGrade.grade}</p>
                        <p className="text-emerald-200 text-xs">{overallGrade.label}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Progress bar */}
                <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Overall Performance</span>
                    <span className={`text-sm font-bold ${overallGrade.color}`}>
                      {overallGrade.grade} — {overallGrade.label}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${overallPercent}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        overallPercent >= 70 ? "bg-emerald-500" :
                        overallPercent >= 50 ? "bg-yellow-400" : "bg-red-500"
                      }`}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-400">0%</span>
                    <span className="text-xs text-gray-400">100%</span>
                  </div>
                </div>

                {/* Subject wise result */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
                >
                  <div className="px-6 py-4 border-b border-emerald-50 flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600" />
                    <h3 className="font-bold text-emerald-900">Subject-wise Result</h3>
                  </div>

                  {examMarks.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p>No marks found for this exam</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-emerald-50/50">
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Obtained</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Total</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Performance</th>
                            <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Grade</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-50">
                          {examMarks.map((mark, i) => {
                            const total = getTotalMarks(mark.exam_id, mark.subject_id);
                            const percent = total > 0
                              ? Math.round((mark.obtained_marks / total) * 100)
                              : 0;
                            const grade = getGrade(percent);

                            return (
                              <motion.tr
                                key={mark.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: i * 0.05 }}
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
                                  <span className="text-lg font-bold text-emerald-700">
                                    {mark.obtained_marks}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                                  {total || "—"}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-2">
                                    <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                                      <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${percent}%` }}
                                        transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                                        className={`h-full rounded-full ${
                                          percent >= 70 ? "bg-emerald-500" :
                                          percent >= 50 ? "bg-yellow-400" : "bg-red-500"
                                        }`}
                                      />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-600">
                                      {percent}%
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                                    percent >= 70
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : percent >= 50
                                      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                      : "bg-red-50 text-red-700 border-red-200"
                                  }`}>
                                    {grade.grade}
                                  </span>
                                </td>
                              </motion.tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}