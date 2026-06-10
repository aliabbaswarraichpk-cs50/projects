"use client";

import { useEffect, useState, useRef } from "react";
import { Bell, Search, Settings, LogOut, Key, X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface HeaderProps {
  title: string;
  subtitle?: string;
  role?: "admin" | "teacher" | "student";
  userName?: string;
}

export default function Header({
  title,
  subtitle,
  role = "admin",
  userName = "Administrator",
}: HeaderProps) {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAnnouncements();
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const fetchAnnouncements = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("announcements")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: false })
      .limit(5);
    setAnnouncements(data || []);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    sessionStorage.clear();
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleChangePassword = async () => {
    setMessage("");
    if (!oldPassword || !newPassword || !confirmPassword) {
      setMessage("All fields are required");
      setIsError(true);
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match");
      setIsError(true);
      return;
    }
    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters");
      setIsError(true);
      return;
    }
    if (oldPassword === newPassword) {
      setMessage("New password must be different");
      setIsError(true);
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    const email = userData.user?.email;

    if (!email) {
      setMessage("Could not verify user");
      setIsError(true);
      setSaving(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: oldPassword,
    });

    if (signInError) {
      setMessage("Current password is incorrect");
      setIsError(true);
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      setMessage(updateError.message);
      setIsError(true);
    } else {
      setMessage("✅ Password updated successfully!");
      setIsError(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
    setSaving(false);
  };

  const roleLabels = {
    admin: "Administrator",
    teacher: "Teacher",
    student: "Student",
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="h-16 bg-white/80 backdrop-blur-md border-b border-emerald-100 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40"
      >
        {/* Left */}
        <div className="hidden lg:block">
          <h1 className="text-lg font-bold text-emerald-900">{title}</h1>
          {subtitle && <p className="text-xs text-emerald-600">{subtitle}</p>}
        </div>

        {/* Mobile title */}
        <div className="lg:hidden">
          <h1 className="text-base font-bold text-emerald-900 ml-12">{title}</h1>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search desktop only */}
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-9 pr-4 py-2 text-sm bg-emerald-50 border border-emerald-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-48"
            />
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfile(false);
              }}
              className="relative w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center hover:bg-emerald-100 transition-colors border border-emerald-100"
            >
              <Bell className="w-4 h-4 text-emerald-600" />
              {announcements.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-emerald-100 z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-emerald-50 flex items-center justify-between">
                    <h3 className="font-bold text-emerald-900 text-sm">
                      Announcements
                    </h3>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      {announcements.length}
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto custom-scroll">
                    {announcements.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No announcements</p>
                      </div>
                    ) : (
                      <div>
                        {announcements.map((a) => (
                          <div
                            key={a.id}
                            className="px-4 py-3 border-b border-emerald-50 last:border-0 hover:bg-emerald-50/50"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Bell className="w-3.5 h-3.5 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-emerald-900">
                                  {a.title}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                  {a.content}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 hover:bg-emerald-100 transition-colors"
            >
              <div className="w-6 h-6 gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {userName.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-sm font-medium text-emerald-900 hidden sm:block max-w-24 truncate">
                {userName}
              </span>
              <ChevronDown className="w-3 h-3 text-emerald-600 hidden sm:block" />
            </button>

            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-2xl border border-emerald-100 z-50 overflow-hidden"
                >
                  {/* Profile Header */}
                  <div className="px-4 py-4 bg-gradient-to-r from-emerald-50 to-emerald-100/50 border-b border-emerald-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center">
                        <span className="text-white font-bold">
                          {userName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-emerald-900 truncate max-w-32">
                          {userName}
                        </p>
                        <p className="text-xs text-emerald-600">
                          {roleLabels[role]}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2">
                    {role === "admin" && (
                      <button
                        onClick={() => {
                          setShowProfile(false);
                          router.push("/dashboard/admin/settings");
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50 transition-colors text-left group"
                      >
                        <Settings className="w-4 h-4 text-emerald-600" />
                        <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">
                          Settings
                        </span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setShowProfile(false);
                        setShowPasswordModal(true);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50 transition-colors text-left group"
                    >
                      <Key className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">
                        Change Password
                      </span>
                    </button>

                    <div className="border-t border-emerald-50 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-colors text-left group"
                      >
                        <LogOut className="w-4 h-4 text-red-400" />
                        <span className="text-sm font-medium text-red-400 group-hover:text-red-500">
                          Logout
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.header>

      {/* Change Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) =>
              e.target === e.currentTarget && setShowPasswordModal(false)
            }
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-emerald-900">
                    Change Password
                  </h2>
                  <p className="text-sm text-gray-500">
                    Verify old password then set new one
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setMessage("");
                  }}
                  className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Old Password */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showOld ? "text" : "password"}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOld(!showOld)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 text-sm"
                    >
                      {showOld ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 text-sm"
                    >
                      {showNew ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="text-sm font-medium text-emerald-900 block mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 text-sm"
                    >
                      {showConfirm ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Password strength */}
                {newPassword && (
                  <div>
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-all ${
                            newPassword.length >= level * 3
                              ? newPassword.length >= 12
                                ? "bg-emerald-500"
                                : newPassword.length >= 8
                                ? "bg-yellow-400"
                                : "bg-red-400"
                              : "bg-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-400">
                      {newPassword.length < 6
                        ? "Too short"
                        : newPassword.length < 8
                        ? "Weak"
                        : newPassword.length < 12
                        ? "Good"
                        : "Strong"}
                    </p>
                  </div>
                )}

                {/* Message */}
                {message && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-sm px-4 py-3 rounded-xl border ${
                      isError
                        ? "bg-red-50 text-red-600 border-red-200"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {message}
                  </motion.p>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setMessage("");
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-emerald-100 text-emerald-700 font-medium text-sm"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleChangePassword}
                  disabled={saving}
                  className="flex-1 gradient-primary text-white font-semibold py-3 rounded-xl text-sm shadow-emerald"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Updating...
                    </span>
                  ) : (
                    "Update Password"
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}