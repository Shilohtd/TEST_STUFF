"use client";

import { useCallback, useEffect, useState } from "react";
import { api, DiscoverProfile } from "@/lib/api";
import CompatibilityScore from "@/components/CompatibilityScore";
import FitnessBadge from "@/components/FitnessBadge";

export default function DiscoverPage() {
  const [profiles, setProfiles] = useState<DiscoverProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [matchModal, setMatchModal] = useState<{ name: string; score: number } | null>(null);

  const loadProfiles = useCallback(async () => {
    try {
      const data = await api.discover.profiles();
      setProfiles(data.profiles);
      setCurrentIndex(0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const handleSwipe = async (direction: "like" | "pass") => {
    const profile = profiles[currentIndex];
    if (!profile) return;

    try {
      const result = await api.discover.swipe({
        target_user_id: profile.id,
        direction,
      });

      if (result.matched) {
        setMatchModal({
          name: profile.display_name,
          score: result.compatibility_score || 0,
        });
      }
    } catch {
      // ignore
    }

    if (currentIndex < profiles.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      // Reload more profiles
      loadProfiles();
    }
  };

  const profile = profiles[currentIndex];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-white/50">Finding matches...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
        <div className="text-6xl mb-4">🏃</div>
        <h2 className="text-xl font-bold mb-2">No more profiles</h2>
        <p className="text-white/50 mb-6">Check back later or expand your distance preferences</p>
        <button onClick={loadProfiles} className="btn-primary">
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">
          <span className="text-primary-400">Run</span>Club
        </h1>
      </div>

      {/* Profile Card */}
      <div className="card overflow-hidden">
        {/* Photo */}
        <div className="aspect-[3/4] bg-gradient-to-br from-primary-400/20 to-purple-500/20 relative flex items-center justify-center">
          <span className="text-8xl">🏃</span>
          {/* Compatibility badge */}
          <div className="absolute top-4 right-4">
            <CompatibilityScore score={profile.compatibility_score} size={56} strokeWidth={3} />
          </div>
        </div>

        {/* Info */}
        <div className="p-5">
          <div className="flex items-baseline gap-2 mb-1">
            <h2 className="text-2xl font-bold">{profile.display_name}</h2>
            {profile.age && <span className="text-white/50 text-lg">{profile.age}</span>}
          </div>
          {profile.city && (
            <p className="text-white/40 text-sm mb-3">{profile.city}</p>
          )}

          {/* Fitness Badges */}
          {profile.fitness_badges && profile.fitness_badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {profile.fitness_badges.map((badge, i) => (
                <FitnessBadge key={i} badge={badge} />
              ))}
            </div>
          )}

          {/* Bio */}
          {profile.bio && (
            <p className="text-white/60 text-sm">{profile.bio}</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-6 mt-6 mb-8">
        <button
          onClick={() => handleSwipe("pass")}
          className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-red-500/20 hover:border-red-500/30 transition-colors"
        >
          <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          onClick={() => handleSwipe("like")}
          className="w-20 h-20 rounded-full bg-primary-400/20 border border-primary-400/30 flex items-center justify-center hover:bg-primary-400/30 transition-colors"
        >
          <svg className="w-10 h-10 text-primary-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* Match Modal */}
      {matchModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-6">
          <div className="animate-match text-center">
            <div className="text-6xl animate-heartbeat mb-6">❤️</div>
            <h2 className="text-3xl font-bold mb-2">It&apos;s a Match!</h2>
            <p className="text-white/60 mb-2">
              You and {matchModal.name} like each other
            </p>
            <p className="text-primary-400 font-semibold mb-8">
              {matchModal.score}% Compatible
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMatchModal(null)}
                className="btn-secondary flex-1"
              >
                Keep Swiping
              </button>
              <button
                onClick={() => {
                  setMatchModal(null);
                  window.location.href = "/messages";
                }}
                className="btn-primary flex-1"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
