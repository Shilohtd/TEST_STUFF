"use client";

import { useCallback, useEffect, useState } from "react";
import { api, DiscoverProfile } from "@/lib/api";
import ProfileCard from "@/components/ProfileCard";

export default function DiscoverPage() {
  const [profiles, setProfiles] = useState<DiscoverProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [matchModal, setMatchModal] = useState<{ name: string; score: number; matchId: string } | null>(null);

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
    if (!profile || swiping) return;

    setSwiping(true);
    try {
      const result = await api.discover.swipe({
        target_user_id: profile.id,
        direction,
      });

      if (result.matched) {
        setMatchModal({
          name: profile.display_name,
          score: result.compatibility_score || profile.compatibility_score,
          matchId: result.match_id || "",
        });
      }
    } catch {
      // ignore
    }

    if (currentIndex < profiles.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      await loadProfiles();
    }
    setSwiping(false);
  };

  const profile = profiles[currentIndex];

  if (loading) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary-400/20 border-t-primary-400" />
        <p className="text-sm text-white/40">Finding people near you...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary-400/10">
          <svg className="h-12 w-12 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
          </svg>
        </div>
        <h2 className="mb-2 text-xl font-bold text-white">No more profiles</h2>
        <p className="mb-6 max-w-xs text-sm text-white/50">
          You&apos;ve seen everyone nearby. Check back later or expand your preferences in settings.
        </p>
        <button onClick={loadProfiles} className="btn-primary">
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-400">
            <span className="text-sm font-bold text-white">R</span>
          </div>
          <span className="text-lg font-bold text-white">Discover</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-white/30">
          <span>{currentIndex + 1}</span>
          <span>/</span>
          <span>{profiles.length}</span>
        </div>
      </div>

      {/* Profile Card */}
      <ProfileCard
        profile={profile}
        onLike={() => handleSwipe("like")}
        onPass={() => handleSwipe("pass")}
      />

      {/* Match Celebration Modal */}
      {matchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-6 backdrop-blur-sm">
          <div className="animate-match w-full max-w-sm text-center">
            {/* Confetti dots */}
            <div className="relative mb-8">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute left-1/2 top-1/2"
                  style={{
                    transform: `rotate(${i * 30}deg) translateY(-60px)`,
                  }}
                >
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: ["#FF6B35", "#22c55e", "#eab308", "#a855f7", "#3b82f6", "#ec4899"][i % 6],
                      animation: `confetti 1.5s ease-out ${i * 0.1}s forwards`,
                    }}
                  />
                </div>
              ))}

              <div className="animate-heartbeat text-7xl">❤️</div>
            </div>

            <h2 className="mb-2 text-3xl font-bold text-white">It&apos;s a Match!</h2>
            <p className="mb-1 text-white/60">
              You and <span className="font-semibold text-white">{matchModal.name}</span> liked each other
            </p>
            <p className="mb-8 text-lg font-semibold text-primary-400">
              {Math.round(matchModal.score)}% Compatible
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
                  window.location.href = `/messages/${matchModal.matchId}`;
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
