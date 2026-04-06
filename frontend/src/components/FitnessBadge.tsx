"use client";

const badgeConfig: Record<string, { icon: string; color: string }> = {
  runner: { icon: "🏃", color: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
  cyclist: { icon: "🚴", color: "bg-green-500/20 text-green-300 border-green-500/30" },
  swimmer: { icon: "🏊", color: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" },
  yoga: { icon: "🧘", color: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
  weightlifting: { icon: "🏋️", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  hiking: { icon: "🥾", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
  marathon: { icon: "🏅", color: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30" },
  "early bird": { icon: "🌅", color: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  consistent: { icon: "🔥", color: "bg-red-500/20 text-red-300 border-red-500/30" },
  "speed demon": { icon: "⚡", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  endurance: { icon: "💪", color: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" },
  triathlete: { icon: "🏆", color: "bg-pink-500/20 text-pink-300 border-pink-500/30" },
};

interface FitnessBadgeProps {
  badge: string;
  size?: "sm" | "md";
}

export default function FitnessBadge({ badge, size = "sm" }: FitnessBadgeProps) {
  const key = badge.toLowerCase();
  const config = badgeConfig[key] || {
    icon: "🎯",
    color: "bg-gray-500/20 text-gray-300 border-gray-500/30",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${
        config.color
      } ${size === "sm" ? "text-xs" : "text-sm"}`}
    >
      <span>{config.icon}</span>
      <span className="capitalize">{badge}</span>
    </span>
  );
}
