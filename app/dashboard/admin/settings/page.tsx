"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Lock, Shield, Eye, EyeOff } from "lucide-react";
import Header from "@/components/layout/Header";
import { createClient } from "@/lib/supabase/client";

export default function AdminSettingsPage() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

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
      setMessage("New password must be at least 6 characters");
      setIsError(true);
      return;
    }
    if (oldPassword === newPassword) {
      setMessage("New password must be different from old password");
      setIsError(true);
      return;
    }

    setSaving(true);

    const supabase = createClient();

    // Step 1: Verify old password by re-authenticating
    const { data: userData } = await supabase.auth.getUser();
    const email = userData.user?.email;

    if (!email) {
      setMessage("Could not verify user");
      setIsError(true);
      setSaving(false);
      return;
    }

    // Step 2: Sign in with old password to verify
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: oldPassword,
    });

    if (signInError) {
      setMessage("Old password is incorrect");
      setIsError(true);
      setSaving(false);
      return;
    }

    // Step 3: Update to new password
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30">
      <Header title="Settings" subtitle="Manage system settings" />
      <div className="p-6 space-y-6 max-w-2xl">

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900">Admin Profile</h3>
              <p className="text-sm text-gray-500">Your account information</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "Role", value: "Administrator" },
              { label: "Access Level", value: "Full Access" },
              { label: "System", value: "Superior College ERP" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-emerald-50 last:border-0">
                <span className="text-sm text-gray-500">{item.label}</span>
                <span className="text-sm font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Change Password */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Lock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900">Change Password</h3>
              <p className="text-sm text-gray-500">Verify old password then set new one</p>
            </div>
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600"
                >
                  {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password strength indicator */}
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

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleChangePassword}
              disabled={saving}
              className="gradient-primary text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-emerald flex items-center gap-2"
            >
              {saving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying & Updating...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Update Password
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Security Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900">Security</h3>
              <p className="text-sm text-gray-500">System security information</p>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { label: "Session Timeout", value: "15 minutes" },
              { label: "Authentication", value: "Supabase Auth" },
              { label: "Database Security", value: "RLS Enabled" },
              { label: "Data Encryption", value: "AES-256" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-emerald-50 last:border-0">
                <span className="text-sm text-gray-500">{item.label}</span>
                <span className="text-sm font-semibold text-emerald-700">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}