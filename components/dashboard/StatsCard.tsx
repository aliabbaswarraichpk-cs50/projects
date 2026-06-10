"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color: "emerald" | "blue" | "purple" | "orange";
  delay?: number;
}

const colorMap = {
  emerald: {
    bg: "bg-emerald-50",
    icon: "bg-emerald-500",
    text: "text-emerald-600",
    border: "border-emerald-100",
    glow: "shadow-emerald-500/20",
  },
  blue: {
    bg: "bg-blue-50",
    icon: "bg-blue-500",
    text: "text-blue-600",
    border: "border-blue-100",
    glow: "shadow-blue-500/20",
  },
  purple: {
    bg: "bg-purple-50",
    icon: "bg-purple-500",
    text: "text-purple-600",
    border: "border-purple-100",
    glow: "shadow-purple-500/20",
  },
  orange: {
    bg: "bg-orange-50",
    icon: "bg-orange-500",
    text: "text-orange-600",
    border: "border-orange-100",
    glow: "shadow-orange-500/20",
  },
} as const;

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  delay = 0,
}: StatsCardProps) {
  const c = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`bg-white rounded-2xl p-6 border ${c.border} shadow-lg ${c.glow} hover:shadow-xl transition-shadow cursor-default`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 ${c.icon} rounded-xl flex items-center justify-center shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>

        <span className={`text-xs font-medium ${c.text} ${c.bg} px-2.5 py-1 rounded-full border ${c.border}`}>
          Live
        </span>
      </div>

      <div>
        <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
        <p className="text-sm font-medium text-gray-600">{title}</p>

        {subtitle && (
          <p className={`text-xs ${c.text} mt-1`}>{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}