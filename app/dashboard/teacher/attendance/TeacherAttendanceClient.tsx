"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Save,
  CheckCircle,
  XCircle,
  Clock,
  BookOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  teacher: any;
  programs: any[];
  sessions: any[];
  teacherSubjects: any[];
}

interface Student {
  id: number;
  full_name: string;
  roll_number: string;
}

type AttendanceStatus = "Present" | "Absent" | "Leave";

interface AttendanceRecord {
  student_id: number;
  status: AttendanceStatus;
  remarks: string;
}

// ✅ AlreadyMarkedLectures component — OUTSIDE main component
function AlreadyMarkedLectures({
  selectedDate,
  studentIds,
}: {
  selectedDate: string;
  selectedSubject: string;
  studentIds: number[];
}) {
  const [markedLectures, setMarkedLectures] = useState<number[]>([]);

  useEffect(() => {
    const fetchMarked = async () => {
      if (!studentIds.length) return;
      const supabase = createClient();
      const { data } = await supabase
        .from("attendance")
        .select("lecture_no")
        .eq("attendance_date", selectedDate)
        .in("student_id", studentIds);

      const lectures = [...new Set(data?.map((d) => d.lecture_no) || [])];
      setMarkedLectures(lectures.sort((a, b) => a - b));
    };
    fetchMarked();
  }, [selectedDate, studentIds]);

  if (markedLectures.length === 0) return null;

  return (
    <div className="sm:col-span-2 lg:col-span-3">
      <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 flex items-center gap-3 flex-wrap">
        <span className="text-orange-600 text-sm font-medium">
          ⚠️ Already marked on this date:
        </span>
        <div className="flex gap-2 flex-wrap">
          {markedLectures.map((l) => (
            <span
              key={l}
              className="text-xs bg-orange-100 text-orange-700 px-2.5 py-1 rounded-lg border border-orange-200 font-bold"
            >
              Lecture {l} — Taken
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ✅ Main component
export default function TeacherAttendanceClient({
  teacher,
  programs,
  sessions,
  teacherSubjects,
}: Props) {
  const [selectedProgram, setSelectedProgram] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [lectureNo, setLectureNo] = useState(1);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<number, AttendanceRecord>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [alreadyMarkedError, setAlreadyMarkedError] = useState(false);
  const [skippedCount, setSkippedCount] = useState(0);

  const filteredSubjects = teacherSubjects.filter(
    (ts) =>
      (!selectedProgram || ts.programs?.id === parseInt(selectedProgram)) &&
      (!selectedSession || ts.sessions?.id === parseInt(selectedSession))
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
    const initial: Record<number, AttendanceRecord> = {};
    data?.forEach((s) => {
      initial[s.id] = { student_id: s.id, status: "Present", remarks: "" };
    });
    setAttendance(initial);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedProgram, selectedSession]);

  const updateStatus = (studentId: number, status: AttendanceStatus) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  };

  const updateRemarks = (studentId: number, remarks: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  };

  const handleSave = async () => {
    if (students.length === 0) return;
    if (!selectedSubject) {
      alert("Please select a subject first!");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const { data: existing } = await supabase
      .from("attendance")
      .select("student_id")
      .eq("attendance_date", selectedDate)
      .eq("lecture_no", lectureNo)
      .in("student_id", students.map((s) => s.id));

    const alreadyMarked = new Set(existing?.map((e) => e.student_id) || []);

    const newRecords = Object.values(attendance)
      .filter((a) => !alreadyMarked.has(a.student_id))
      .map((a) => ({
        student_id: a.student_id,
        attendance_date: selectedDate,
        status: a.status,
        remarks: a.remarks,
        teacher_id: teacher?.id || null,
        subject_id: parseInt(selectedSubject),
        lecture_no: lectureNo,
      }));

    if (newRecords.length === 0) {
      setAlreadyMarkedError(true);
      setTimeout(() => setAlreadyMarkedError(false), 4000);
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("attendance").insert(newRecords);

    if (error) {
      console.error("Attendance error:", error);
    } else {
      setSaved(true);
      const skipped = students.length - newRecords.length;
      setSkippedCount(skipped);
      setTimeout(() => {
        setSaved(false);
        setSkippedCount(0);
      }, 4000);
    }
    setSaving(false);
  };

  const presentCount = Object.values(attendance).filter((a) => a.status === "Present").length;
  const absentCount = Object.values(attendance).filter((a) => a.status === "Absent").length;
  const leaveCount = Object.values(attendance).filter((a) => a.status === "Leave").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-blue-50/30">
      {/* Header */}
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-blue-100 flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-blue-900">Mark Attendance</h1>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-medium"
            >
              ✅ {skippedCount > 0
                ? `Saved! (${skippedCount} already marked skipped)`
                : "Attendance saved!"}
            </motion.span>
          )}
          {alreadyMarkedError && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-200 font-medium"
            >
              ❌ Lecture {lectureNo} already marked for this date!
            </motion.span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-lg">
          <h3 className="font-bold text-blue-900 mb-4">
            Select Class, Subject & Lecture
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Program */}
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">
                Program
              </label>
              <select
                value={selectedProgram}
                onChange={(e) => {
                  setSelectedProgram(e.target.value);
                  setSelectedSubject("");
                }}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Program</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Session */}
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">
                Session
              </label>
              <select
                value={selectedSession}
                onChange={(e) => {
                  setSelectedSession(e.target.value);
                  setSelectedSubject("");
                }}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Session</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">Select Subject</option>
                {filteredSubjects.map((ts, index) => (
                  <option key={`${ts.id}-${index}`} value={ts.subjects?.id}>
                    {ts.subjects?.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            {/* Lecture Number */}
            <div>
              <label className="text-sm font-medium text-blue-900 block mb-1.5">
                Lecture Number
              </label>
              <select
                value={lectureNo}
                onChange={(e) => setLectureNo(parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>Lecture {n}</option>
                ))}
              </select>
            </div>

            {/* Summary pill */}
            {selectedSubject && selectedProgram && selectedSession && (
              <div className="flex items-end">
                <div className="w-full bg-blue-50 rounded-xl p-3 border border-blue-100">
                  <p className="text-xs text-blue-500 font-medium">Marking for</p>
                  <p className="text-sm font-bold text-blue-900">
                    {filteredSubjects.find(
                      (ts) => ts.subjects?.id === parseInt(selectedSubject)
                    )?.subjects?.name}
                  </p>
                  <p className="text-xs text-blue-600">
                    Lecture {lectureNo} •{" "}
                    {new Date(selectedDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            )}

            {/* Already marked lectures */}
            {selectedProgram && selectedSession && selectedDate && students.length > 0 && (
              <AlreadyMarkedLectures
                selectedDate={selectedDate}
                selectedSubject={selectedSubject}
                studentIds={students.map((s) => s.id)}
              />
            )}
          </div>
        </div>

        {/* Stats */}
        {students.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Present", value: presentCount, color: "bg-emerald-500", icon: CheckCircle },
              { label: "Absent", value: absentCount, color: "bg-red-500", icon: XCircle },
              { label: "Leave", value: leaveCount, color: "bg-orange-500", icon: Clock },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 border border-blue-100 shadow-sm"
              >
                <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mb-2`}>
                  <stat.icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Students */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : students.length > 0 ? (
          <div className="bg-white rounded-2xl border border-blue-100 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-blue-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-blue-900">Students</h3>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  {students.length}
                </span>
                {selectedSubject && (
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    Lecture {lectureNo}
                  </span>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving || !selectedSubject}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-semibold"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Attendance"}
              </motion.button>
            </div>

            <div className="divide-y divide-blue-50">
              {students.map((student, i) => {
                const record = attendance[student.id];
                return (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-blue-50/20"
                  >
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-bold">
                        {student.full_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {student.full_name}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">
                        {student.roll_number}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {(["Present", "Absent", "Leave"] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => updateStatus(student.id, status)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            record?.status === status
                              ? status === "Present"
                                ? "bg-emerald-500 text-white shadow-sm"
                                : status === "Absent"
                                ? "bg-red-500 text-white shadow-sm"
                                : "bg-orange-500 text-white shadow-sm"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      placeholder="Remarks"
                      value={record?.remarks || ""}
                      onChange={(e) => updateRemarks(student.id, e.target.value)}
                      className="w-32 px-3 py-1.5 text-xs rounded-lg border border-blue-100 bg-blue-50/50 focus:outline-none focus:ring-1 focus:ring-blue-400 hidden sm:block"
                    />
                  </motion.div>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-blue-50 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving || !selectedSubject}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-sm font-semibold"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save All Attendance"}
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">
              Select program and session to load students
            </p>
          </div>
        )}
      </div>
    </div>
  );
}