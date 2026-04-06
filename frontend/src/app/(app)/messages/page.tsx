"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Match } from "@/lib/api";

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
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-white/50">Loading conversations...</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>

      {matches.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">💬</div>
          <h2 className="text-xl font-bold mb-2">No conversations yet</h2>
          <p className="text-white/50">Match with someone to start chatting</p>
        </div>
      ) : (
        <div className="space-y-1">
          {matches.map((match) => (
            <Link
              key={match.id}
              href={`/messages/${match.id}`}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400/30 to-purple-500/30 flex items-center justify-center text-xl shrink-0">
                🏃
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{match.user.display_name}</div>
                {match.last_message ? (
                  <p className="text-xs text-white/40 truncate">{match.last_message.content}</p>
                ) : (
                  <p className="text-xs text-primary-400">New match — say hello!</p>
                )}
              </div>
              {match.last_message && (
                <span className="text-xs text-white/30">
                  {new Date(match.last_message.sent_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
