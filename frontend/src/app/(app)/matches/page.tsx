"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Match } from "@/lib/api";
import CompatibilityScore from "@/components/CompatibilityScore";

function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.matches
      .list()
      .then((data) => setMatches(data.matches))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 pt-4">
        <h1 className="mb-6 text-2xl font-bold text-white">Matches</h1>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse p-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-28 rounded bg-white/10" />
                  <div className="h-3 w-40 rounded bg-white/5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-4">
      <h1 className="mb-6 text-2xl font-bold text-white">Matches</h1>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-400/10">
            <svg
              className="h-10 w-10 text-primary-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-bold text-white">No matches yet</h2>
          <p className="mb-6 text-sm text-white/50">Keep swiping to find your fitness partner</p>
          <Link href="/discover" className="btn-primary">
            Start Discovering
          </Link>
        </div>
      ) : (
        <>
          {/* New matches row (no messages yet) */}
          {matches.some((m) => !m.last_message) && (
            <div className="mb-6">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/40">
                New Matches
              </h2>
              <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
                {matches
                  .filter((m) => !m.last_message)
                  .map((match) => (
                    <Link
                      key={match.id}
                      href={`/messages/${match.id}`}
                      className="flex flex-shrink-0 flex-col items-center gap-2"
                    >
                      <div className="relative">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-primary-400 bg-gradient-to-br from-primary-400/30 to-purple-500/30">
                          {match.user.photos && match.user.photos.length > 0 ? (
                            <img
                              src={match.user.photos[0]}
                              alt={match.user.display_name}
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-lg font-bold text-white">
                              {match.user.display_name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-dark-900 text-[10px] font-bold text-primary-400">
                          {Math.round(match.compatibility_score)}%
                        </div>
                      </div>
                      <span className="max-w-[72px] truncate text-xs text-white/70">
                        {match.user.display_name.split(" ")[0]}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          )}

          {/* Conversations */}
          {matches.some((m) => m.last_message) && (
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/40">
                Conversations
              </h2>
              <div className="space-y-2">
                {matches
                  .filter((m) => m.last_message)
                  .map((match) => (
                    <Link
                      key={match.id}
                      href={`/messages/${match.id}`}
                      className="card flex items-center gap-4 p-4 transition-all duration-200 hover:border-white/10"
                    >
                      <div className="relative flex-shrink-0">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-400/30 to-purple-500/30">
                          {match.user.photos && match.user.photos.length > 0 ? (
                            <img
                              src={match.user.photos[0]}
                              alt={match.user.display_name}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <span className="font-bold text-white">
                              {match.user.display_name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="truncate text-sm font-semibold text-white">
                            {match.user.display_name}
                          </h3>
                          <span className="flex-shrink-0 text-[11px] text-white/30">
                            {formatTimeAgo(match.last_message!.sent_at)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-white/40">
                          {match.last_message!.content}
                        </p>
                      </div>
                      <CompatibilityScore score={match.compatibility_score} size={36} strokeWidth={2} />
                    </Link>
                  ))}
              </div>
            </div>
          )}

          {/* All matches have no messages */}
          {matches.every((m) => !m.last_message) && (
            <div className="mt-4 rounded-xl border border-dashed border-white/10 py-8 text-center">
              <p className="text-sm text-white/40">Tap a match to start chatting!</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
