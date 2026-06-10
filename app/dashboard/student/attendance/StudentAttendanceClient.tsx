"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, CheckCircle, XCircle, Clock, Minus, BookOpen } from "lucide-react";

interface Props {
  student: any;
  attendance: any[];
  subjects: { id: number; name: string }[];
}

export default function StudentAttendanceClient({ student, attendance, subjects }: Props) {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedSubject, setSelectedSubject] = useState("");

  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
  ];

  const years = [2024, 2025, 2026];

  // Filter attendance by subject if selected
  const filteredAttendance = attendance.filter((a) =>
    selectedSubject ? a.subject_id === parseInt(selectedSubject) : true
  );

  // Get days in selected month
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1).getDay();

  // Build calendar — group by date (multiple lectures per day)
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayRecords = filteredAttendance.filter((a) => a.attendance_date === dateStr);
    const dayOfWeek = new Date(selectedYear, selectedMonth, day).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Determine overall status for the day
    const hasAbsent = dayRecords.some((r) => r.status === "Absent");
    const hasPresent = dayRecords.some((r) => r.status === "Present");
    const hasLeave = dayRecords.some((r) => r.status === "Leave");

    let overallStatus = null;
    if (dayRecords.length > 0) {
      if (hasAbsent && hasPresent) overallStatus = "Mixed";
      else if (hasAbsent) overallStatus = "Absent";
      else if (hasLeave) overallStatus = "Leave";
      else if (hasPresent) overallStatus = "Present";
    }

    return { day, dateStr, dayRecords, isWeekend, overallStatus };
  });

  // Month stats
  const monthRecords = filteredAttendance.filter((a) => {
    const d = new Date(a.attendance_date);
    return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
  });

  const presentCount = monthRecords.filter((a) => a.status === "Present").length;
  const absentCount = monthRecords.filter((a) => a.status === "Absent").length;
  const leaveCount = monthRecords.filter((a) => a.status === "Leave").length;
  const totalLectures = monthRecords.length;
  const attendancePercent = totalLectures > 0
    ? Math.round((presentCount / totalLectures) * 100)
    : 0;

  const getStatusStyle = (status: string | null, isWeekend: boolean) => {
    if (isWeekend) return "bg-gray-50 border-gray-100 text-gray-300";
    if (!status) return "bg-white border-gray-100 text-gray-400";
    if (status === "Present") return "bg-emerald-50 border-emerald-200 text-emerald-700";
    if (status === "Absent") return "bg-red-50 border-red-200 text-red-700";
    if (status === "Leave") return "bg-orange-50 border-orange-200 text-orange-700";
    if (status === "Mixed") return "bg-yellow-50 border-yellow-200 text-yellow-700";
    return "bg-white border-gray-100";
  };

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <div className="h-16 bg-white/80 backdrop-blur-md border-b border-emerald-100 flex items-center px-6 sticky top-0 z-40">
        <ClipboardList className="w-5 h-5 text-emerald-600 mr-2" />
        <h1 className="text-lg font-bold text-emerald-900">My Attendance</h1>
      </div>

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg">
          <h3 className="font-bold text-emerald-900 mb-4">Filter Attendance</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-emerald-900 block mb-1.5">Month</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                {months.map((m, i) => (
                  <option key={i} value={i}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-emerald-900 block mb-1.5">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-emerald-900 block mb-1.5">Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Lectures Present", value: presentCount, color: "bg-emerald-500", icon: CheckCircle },
            { label: "Lectures Absent", value: absentCount, color: "bg-red-500", icon: XCircle },
            { label: "On Leave", value: leaveCount, color: "bg-orange-500", icon: Clock },
            { label: "Attendance %", value: `${attendancePercent}%`, color: "bg-emerald-500", icon: BookOpen },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm"
            >
              <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mb-2`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-emerald-900">
                {months[selectedMonth]} {selectedYear}
              </h3>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "Present", color: "bg-emerald-500" },
                { label: "Absent", color: "bg-red-500" },
                { label: "Leave", color: "bg-orange-500" },
                { label: "Mixed", color: "bg-yellow-400" },
                { label: "Not Marked", color: "bg-gray-300" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1">
                  <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
                  <span className="text-xs text-gray-500">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-7 gap-2 mb-2">
              {dayNames.map((d) => (
                <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayOfMonth }, (_, i) => (
                <div key={`empty-${i}`} />
              ))}

              {calendarDays.map(({ day, dayRecords, isWeekend, overallStatus }) => (
                <motion.div
                  key={day}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: day * 0.01 }}
                  className={`relative rounded-xl border p-1.5 flex flex-col items-center justify-center min-h-[56px] ${getStatusStyle(overallStatus, isWeekend)}`}
                >
                  <span className="text-sm font-bold">{day}</span>
                  {!isWeekend && dayRecords.length > 0 && (
                    <span className="text-[9px] font-medium mt-0.5">
                      {dayRecords.length} lec
                    </span>
                  )}
                  {!isWeekend && dayRecords.length === 0 && (
                    <span className="text-[9px] text-gray-300 mt-0.5">—</span>
                  )}
                  {isWeekend && (
                    <span className="text-[9px] text-gray-300 mt-0.5">Off</span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Detailed Records */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-emerald-100 shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-emerald-50">
            <h3 className="font-bold text-emerald-900">
              Detailed Records — {months[selectedMonth]} {selectedYear}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-emerald-50/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">#</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Subject</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Lecture</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-emerald-700 uppercase">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {monthRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      No attendance records for this month
                    </td>
                  </tr>
                ) : (
                  monthRecords.map((record, i) => (
                    <tr key={record.id} className="hover:bg-emerald-50/20">
                      <td className="px-6 py-3 text-sm text-gray-400">{i + 1}</td>
                      <td className="px-6 py-3 text-sm text-gray-700">
                        {new Date(record.attendance_date + "T00:00:00").toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-lg border border-blue-100 font-medium">
                          {record.subjects?.name || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-600">
                        Lecture {record.lecture_no || 1}
                      </td>
                      <td className="px-6 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          record.status === "Present"
                            ? "bg-emerald-100 text-emerald-700"
                            : record.status === "Absent"
                            ? "bg-red-100 text-red-700"
                            : "bg-orange-100 text-orange-700"
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500">
                        {record.remarks || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}