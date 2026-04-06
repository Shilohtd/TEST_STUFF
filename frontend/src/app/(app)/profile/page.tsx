"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { api, FitnessConnection, FitnessSummary } from "@/lib/api";
import FitnessBadge from "@/components/FitnessBadge";
import CompatibilityScore from "@/components/CompatibilityScore";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [connections, setConnections] = useState<FitnessConnection[]>([]);
  const [summary, setSummary] = useState<FitnessSummary | null>(null);

  useEffect(() => {
    api.fitness.connections().then(setConnections).catch(() => {});
    api.fitness.summary().then(setSummary).catch(() => {});
  }, []);

  if (!user) return null;

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Profile</h1>
        <Link href="/settings" className="text-white/40 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </Link>
      </div>

      {/* Profile Header */}
      <div className="card p-6 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400/30 to-purple-500/30 flex items-center justify-center text-4xl">
            🏃
          </div>
          <div>
            <h2 className="text-xl font-bold">{user.display_name}</h2>
            {user.city && <p className="text-white/40 text-sm">{user.city}</p>}
            {user.fitness_level && (
              <span className="text-xs bg-primary-400/20 text-primary-300 px-2 py-0.5 rounded-full capitalize mt-1 inline-block">
                {user.fitness_level}
              </span>
            )}
          </div>
        </div>
        {user.bio && <p className="text-white/60 text-sm">{user.bio}</p>}
      </div>

      {/* Fitness Summary */}
      {summary && (
        <div className="card p-6 mb-4">
          <h3 className="font-semibold mb-4">Fitness Stats</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary-400">
                {Math.round(summary.fitness_score)}
              </div>
              <div className="text-xs text-white/40">Fitness Score</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {Math.round(summary.weekly_activities)}
              </div>
              <div className="text-xs text-white/40">Weekly Activities</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {Math.round(summary.weekly_duration_minutes)}
              </div>
              <div className="text-xs text-white/40">Weekly Minutes</div>
            </div>
          </div>
        </div>
      )}

      {/* Connected Trackers */}
      <div className="card p-6 mb-4">
        <h3 className="font-semibold mb-4">Connected Trackers</h3>
        {connections.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-white/40 text-sm mb-3">No trackers connected yet</p>
            <Link href="/settings" className="text-primary-400 text-sm hover:underline">
              Connect your first tracker
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {connections.map((conn) => (
              <div
                key={conn.provider}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5"
              >
                <div className="w-8 h-8 bg-[#FC4C02]/20 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-[#FC4C02]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium capitalize">{conn.provider}</div>
                  <div className="text-xs text-white/40">Connected</div>
                </div>
                <div className="w-2 h-2 rounded-full bg-green-400" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <button
        onClick={logout}
        className="w-full p-4 rounded-xl text-red-400 bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-colors text-sm font-medium mb-8"
      >
        Log Out
      </button>
    </div>
  );
}
