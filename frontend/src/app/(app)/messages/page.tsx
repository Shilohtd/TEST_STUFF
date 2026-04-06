"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Match } from "@/lib/api";

function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function MessagesPage() {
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
        <h1 className="mb-6 text-2xl font-bold text-white">Messages</h1>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl p-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-white/10" />
                  <div className="h-2 w-32 rounded bg-white/5" />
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
      <h1 className="mb-6 text-2xl font-bold text-white">Messages</h1>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/5">
            <svg
              className="h-10 w-10 text-white/30"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
              />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-bold text-white">No conversations</h2>
          <p className="mb-6 text-sm text-white/50">Match with someone to start chatting</p>
          <Link href="/discover" className="btn-primary">
            Find Matches
          </Link>
        </div>
      ) : (
        <div className="space-y-1">
          {matches.map((match) => (
            <Link
              key={match.id}
              href={`/messages/${match.id}`}
              className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-white/5"
            >
              {/* Avatar */}
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-400/30 to-purple-500/30">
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

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="truncate text-sm font-semibold text-white">
                    {match.user.display_name}
                  </h3>
                  {match.last_message && (
                    <span className="flex-shrink-0 text-[11px] text-white/30">
                      {formatTimeAgo(match.last_message.sent_at)}
                    </span>
                  )}
                </div>
                {match.last_message ? (
                  <p className="mt-0.5 truncate text-xs text-white/40">{match.last_message.content}</p>
                ) : (
                  <p className="mt-0.5 text-xs font-medium text-primary-400">New match - say hello!</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
