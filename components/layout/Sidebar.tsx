"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  BarChart3,
  Settings,
  Bell,
  Calendar,
  UserCheck,
  Trophy,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Image from "next/image";

const navItems = [
  { label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Students", href: "/dashboard/admin/students", icon: Users },
  { label: "Teachers", href: "/dashboard/admin/teachers", icon: UserCheck },
  { label: "Programs", href: "/dashboard/admin/programs", icon: GraduationCap },
  { label: "Subjects", href: "/dashboard/admin/subjects", icon: BookOpen },
  { label: "Exams", href: "/dashboard/admin/exams", icon: Calendar },
  { label: "Attendance", href: "/dashboard/admin/attendance", icon: ClipboardList },
  { label: "Marks", href: "/dashboard/admin/marks", icon: Trophy },
  { label: "Results", href: "/dashboard/admin/results", icon: BarChart3 },
  { label: "Announcements", href: "/dashboard/admin/announcements", icon: Bell },
  { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
];

const LogoSection = ({ subtitle }: { subtitle: string }) => (
  <div className="p-5 border-b border-emerald-800/50">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden bg-white">
        <Image
          src="/logo.png"
          alt="Superior College"
          width={40}
          height={40}
          className="object-contain"
        />
      </div>
      <div>
        <p className="text-white font-bold text-base leading-none">Superior College</p>
        <p className="text-emerald-400 text-xs mt-0.5">{subtitle}</p>
      </div>
    </div>
  </div>
);

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    sessionStorage.clear();
    router.push("/login");
  };

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg"
      >
        <Menu className="w-5 h-5 text-white" />
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="lg:hidden fixed left-0 top-0 h-full w-72 bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 z-50 flex flex-col shadow-2xl"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-emerald-800 rounded-xl flex items-center justify-center"
              >
                <X className="w-4 h-4 text-white" />
              </button>

              <LogoSection subtitle="Admin Portal" />

              {/* Mobile Nav */}
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scroll">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                    >
                      <motion.div
                        whileHover={{ x: 4 }}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group cursor-pointer ${
                          isActive
                            ? "bg-emerald-500 shadow-lg shadow-emerald-500/25"
                            : "hover:bg-emerald-800/50"
                        }`}
                      >
                        <item.icon
                          className={`w-5 h-5 flex-shrink-0 ${
                            isActive ? "text-white" : "text-emerald-400 group-hover:text-emerald-300"
                          }`}
                        />
                        <span
                          className={`text-sm font-medium whitespace-nowrap ${
                            isActive ? "text-white" : "text-emerald-300 group-hover:text-white"
                          }`}
                        >
                          {item.label}
                        </span>
                        {isActive && (
                          <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full flex-shrink-0" />
                        )}
                      </motion.div>
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile Logout */}
              <div className="p-3 border-t border-emerald-800/50">
                <button
                  onClick={() => { setMobileOpen(false); handleLogout(); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-500/20 group transition-all"
                >
                  <LogOut className="w-5 h-5 text-emerald-400 group-hover:text-red-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-emerald-300 group-hover:text-red-400">
                    Logout
                  </span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <motion.div
        animate={{ width: collapsed ? 80 : 260 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden lg:flex relative h-screen bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 flex-col shadow-2xl z-50 flex-shrink-0"
      >
        {/* Toggle Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-8 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-400 transition-colors z-50"
        >
          {collapsed ? (
            <span className="text-white text-xs">→</span>
          ) : (
            <span className="text-white text-xs">←</span>
          )}
        </button>

        {/* Desktop Logo */}
        <div className="p-5 border-b border-emerald-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden bg-white">
              <Image
                src="/logo.png"
                alt="Superior College"
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <p className="text-white font-bold text-base leading-none">Superior College</p>
                  <p className="text-emerald-400 text-xs mt-0.5">Admin Portal</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop Nav Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scroll">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ x: collapsed ? 0 : 4 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group cursor-pointer ${
                    isActive
                      ? "bg-emerald-500 shadow-lg shadow-emerald-500/25"
                      : "hover:bg-emerald-800/50"
                  }`}
                >
                  <item.icon
                    className={`w-5 h-5 flex-shrink-0 ${
                      isActive ? "text-white" : "text-emerald-400 group-hover:text-emerald-300"
                    }`}
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className={`text-sm font-medium whitespace-nowrap ${
                          isActive ? "text-white" : "text-emerald-300 group-hover:text-white"
                        }`}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && !collapsed && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 bg-white rounded-full flex-shrink-0"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Logout */}
        <div className="p-3 border-t border-emerald-800/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-500/20 group transition-all"
          >
            <LogOut className="w-5 h-5 text-emerald-400 group-hover:text-red-400 flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="text-sm font-medium text-emerald-300 group-hover:text-red-400"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.div>
    </>
  );
}