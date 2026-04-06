"use client";

import { useEffect, useState } from "react";
import { api, Activity } from "@/lib/api";

const activityIcons: Record<string, string> = {
  run: "🏃",
  ride: "🚴",
  swim: "🏊",
  hike: "🥾",
  walk: "🚶",
  yoga: "🧘",
  workout: "🏋️",
  crossfit: "💪",
  rowing: "🚣",
  default: "🎯",
};

function getIcon(type: string): string {
  const key = type.toLowerCase();
  for (const [k, v] of Object.entries(activityIcons)) {
    if (key.includes(k)) return v;
  }
  return activityIcons.default;
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.fitness
      .activities()
      .then(setActivities)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-white/10" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 rounded bg-white/10" />
                <div className="h-2 w-16 rounded bg-white/5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
        <p className="text-sm text-white/40">No activities yet</p>
        <p className="mt-1 text-xs text-white/25">Connect a tracker to see your workouts here</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="flex items-center gap-3 rounded-xl bg-white/5 p-3 transition-colors hover:bg-white/[0.07]"
        >
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white/5 text-lg">
            {getIcon(activity.type)}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="truncate text-sm font-medium text-white">{activity.name}</h4>
              <span className="flex-shrink-0 text-xs text-white/30">{formatDate(activity.date)}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-3 text-xs text-white/40">
              {activity.distance_km > 0 && <span>{activity.distance_km.toFixed(1)} km</span>}
              <span>{formatDuration(activity.duration_minutes)}</span>
              {activity.pace && <span>{activity.pace} /km</span>}
              {activity.calories && activity.calories > 0 && <span>{activity.calories} cal</span>}
            </div>
          </div>

          <div className="flex-shrink-0">
            <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-white/30">
              {activity.provider}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
