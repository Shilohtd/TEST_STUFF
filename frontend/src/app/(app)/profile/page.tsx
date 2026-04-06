"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { api, FitnessConnection, FitnessSummary } from "@/lib/api";
import FitnessBadge from "@/components/FitnessBadge";
import ActivityFeed from "@/components/ActivityFeed";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [connections, setConnections] = useState<FitnessConnection[]>([]);
  const [summary, setSummary] = useState<FitnessSummary | null>(null);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.fitness.connections().then(setConnections).catch(() => {});
    api.fitness.summary().then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setBio(user.bio || "");
      setCity(user.city || "");
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.profile.update({ bio, city });
      setEditing(false);
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const connectedCount = connections.filter((c) => c.connected).length;

  return (
    <div className="mx-auto max-w-md px-4 pt-4 pb-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <Link href="/settings" className="text-white/40 transition-colors hover:text-white">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </Link>
      </div>

      {/* Profile Header Card */}
      <div className="card mb-4 p-6">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-400/30 to-purple-500/30">
            {user.photos && user.photos.length > 0 ? (
              <img src={user.photos[0]} alt={user.display_name} className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-white">{user.display_name.charAt(0).toUpperCase()}</span>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">{user.display_name}</h2>
                {user.age > 0 && <span className="text-sm text-white/40">{user.age} years old</span>}
              </div>
              <button
                onClick={() => setEditing(!editing)}
                className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/5 hover:text-white"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                  />
                </svg>
              </button>
            </div>

            {!editing && user.city && (
              <div className="mt-1 flex items-center gap-1 text-sm text-white/40">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 0115 0z"
                  />
                </svg>
                {user.city}
              </div>
            )}

            {user.fitness_level && !editing && (
              <span className="mt-2 inline-block rounded-full bg-primary-400/20 px-2.5 py-0.5 text-xs font-medium capitalize text-primary-300">
                {user.fitness_level}
              </span>
            )}
          </div>
        </div>

        {/* Editing fields */}
        {editing ? (
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-white/50">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="input-field h-24 resize-none text-sm"
                placeholder="Tell people about yourself..."
                maxLength={500}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-white/50">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="input-field text-sm"
                placeholder="Where are you based?"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="btn-secondary flex-1 py-2 text-sm">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 py-2 text-sm">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        ) : (
          user.bio && <p className="mt-4 text-sm leading-relaxed text-white/60">{user.bio}</p>
        )}

        {/* Fitness badges */}
        {!editing && user.fitness_badges && user.fitness_badges.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {user.fitness_badges.map((badge, i) => (
              <FitnessBadge key={i} badge={badge} />
            ))}
          </div>
        )}
      </div>

      {/* Fitness Stats */}
      {summary && (
        <div className="card mb-4 p-6">
          <h3 className="mb-4 text-sm font-semibold text-white">Fitness Stats</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/5 p-4 text-center">
              <div className="text-2xl font-bold text-primary-400">{Math.round(summary.fitness_score)}</div>
              <div className="mt-1 text-[11px] text-white/40">Fitness Score</div>
            </div>
            <div className="rounded-xl bg-white/5 p-4 text-center">
              <div className="text-2xl font-bold text-white">{summary.weekly_activities}</div>
              <div className="mt-1 text-[11px] text-white/40">This Week</div>
            </div>
            <div className="rounded-xl bg-white/5 p-4 text-center">
              <div className="text-2xl font-bold text-white">{summary.weekly_distance_km.toFixed(1)}</div>
              <div className="mt-1 text-[11px] text-white/40">km This Week</div>
            </div>
            <div className="rounded-xl bg-white/5 p-4 text-center">
              <div className="text-2xl font-bold text-white">{summary.avg_pace || "---"}</div>
              <div className="mt-1 text-[11px] text-white/40">Avg Pace</div>
            </div>
          </div>

          {/* Streaks */}
          <div className="mt-4 flex gap-4">
            <div className="flex flex-1 items-center gap-3 rounded-xl bg-white/5 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-lg">
                🔥
              </div>
              <div>
                <div className="text-lg font-bold text-white">{summary.streaks.current}</div>
                <div className="text-[11px] text-white/40">Current Streak</div>
              </div>
            </div>
            <div className="flex flex-1 items-center gap-3 rounded-xl bg-white/5 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10 text-lg">
                🏆
              </div>
              <div>
                <div className="text-lg font-bold text-white">{summary.streaks.longest}</div>
                <div className="text-[11px] text-white/40">Longest Streak</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connected Trackers */}
      <div className="card mb-4 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Connected Trackers</h3>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-white/30">
            {connectedCount} connected
          </span>
        </div>
        {connections.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-6 text-center">
            <p className="mb-2 text-sm text-white/40">No trackers connected</p>
            <Link href="/settings" className="text-sm font-medium text-primary-400 hover:text-primary-300">
              Connect your first tracker
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {connections.map((conn) => (
              <div key={conn.provider} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FC4C02]/20">
                  <svg className="h-4 w-4 text-[#FC4C02]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium capitalize text-white">{conn.provider}</div>
                  {conn.username && <div className="text-[11px] text-white/30">@{conn.username}</div>}
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-green-400" />
                  <span className="text-[11px] text-green-400/70">Connected</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="card mb-4 p-6">
        <h3 className="mb-4 text-sm font-semibold text-white">Recent Activity</h3>
        <ActivityFeed />
      </div>

      {/* Log Out */}
      <button
        onClick={logout}
        className="w-full rounded-xl border border-red-500/10 bg-red-500/5 p-4 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
      >
        Log Out
      </button>
    </div>
  );
}
