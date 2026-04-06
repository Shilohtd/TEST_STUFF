"use client";

import { DiscoverProfile } from "@/lib/api";
import CompatibilityScore from "./CompatibilityScore";
import FitnessBadge from "./FitnessBadge";

interface ProfileCardProps {
  profile: DiscoverProfile;
  onLike: () => void;
  onPass: () => void;
}

export default function ProfileCard({ profile, onLike, onPass }: ProfileCardProps) {
  return (
    <div className="animate-fade-in">
      <div className="card overflow-hidden">
        {/* Photo area */}
        <div className="relative aspect-[3/4] bg-gradient-to-br from-primary-400/20 via-purple-500/10 to-dark-900">
          {profile.photos && profile.photos.length > 0 ? (
            <img
              src={profile.photos[0]}
              alt={profile.display_name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="text-center">
                <div className="mb-2 text-8xl opacity-40">
                  {profile.preferred_activities?.includes("running") ? "🏃" :
                   profile.preferred_activities?.includes("cycling") ? "🚴" :
                   profile.preferred_activities?.includes("swimming") ? "🏊" : "🏃"}
                </div>
                <p className="text-sm text-white/20">No photo yet</p>
              </div>
            </div>
          )}

          {/* Gradient overlay at bottom */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-dark-900 to-transparent" />

          {/* Compatibility badge top-right */}
          <div className="absolute right-4 top-4">
            <div className="rounded-2xl bg-black/40 p-1.5 backdrop-blur-sm">
              <CompatibilityScore score={profile.compatibility_score} size={60} strokeWidth={3} />
            </div>
          </div>

          {/* Fitness level tag */}
          {profile.fitness_level && (
            <div className="absolute left-4 top-4">
              <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium capitalize text-white backdrop-blur-sm">
                {profile.fitness_level}
              </span>
            </div>
          )}

          {/* Name overlay at bottom of photo */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                {profile.display_name}
              </h2>
              {profile.age > 0 && (
                <span className="text-lg text-white/80 drop-shadow-lg">{profile.age}</span>
              )}
            </div>
            {profile.city && (
              <div className="mt-1 flex items-center gap-1 text-sm text-white/70 drop-shadow-lg">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 0115 0z" />
                </svg>
                {profile.city}
              </div>
            )}
          </div>
        </div>

        {/* Info section */}
        <div className="p-5">
          {/* Fitness badges */}
          {profile.fitness_badges && profile.fitness_badges.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {profile.fitness_badges.slice(0, 5).map((badge, i) => (
                <FitnessBadge key={i} badge={badge} />
              ))}
              {profile.fitness_badges.length > 5 && (
                <span className="inline-flex items-center rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/40">
                  +{profile.fitness_badges.length - 5}
                </span>
              )}
            </div>
          )}

          {/* Recent activity */}
          {profile.recent_activity && (
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-white/50">
              <svg className="h-4 w-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
              <span>Recent: {profile.recent_activity}</span>
            </div>
          )}

          {/* Bio */}
          {profile.bio && (
            <p className="text-sm leading-relaxed text-white/60">{profile.bio}</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 mb-8 flex items-center justify-center gap-5">
        <button
          onClick={onPass}
          className="group flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-200 hover:border-red-500/30 hover:bg-red-500/10 active:scale-95"
          aria-label="Pass"
        >
          <svg className="h-7 w-7 text-white/50 transition-colors group-hover:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          onClick={onLike}
          className="group flex h-20 w-20 items-center justify-center rounded-full border border-primary-400/30 bg-primary-400/10 transition-all duration-200 hover:bg-primary-400/20 active:scale-95"
          aria-label="Like"
        >
          <svg className="h-9 w-9 text-primary-400 transition-transform group-hover:scale-110" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
