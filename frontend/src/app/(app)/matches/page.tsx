"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Match } from "@/lib/api";
import CompatibilityScore from "@/components/CompatibilityScore";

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
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-white/50">Loading matches...</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <h1 className="text-2xl font-bold mb-6">Matches</h1>

      {matches.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">💪</div>
          <h2 className="text-xl font-bold mb-2">No matches yet</h2>
          <p className="text-white/50 mb-6">Keep swiping to find your workout partner</p>
          <Link href="/discover" className="btn-primary">
            Discover People
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <Link
              key={match.id}
              href={`/messages/${match.id}`}
              className="card p-4 flex items-center gap-4 hover:border-white/10 transition-colors block"
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-400/30 to-purple-500/30 flex items-center justify-center text-2xl shrink-0">
                🏃
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold truncate">{match.user.display_name}</span>
                  {match.user.city && (
                    <span className="text-xs text-white/40">{match.user.city}</span>
                  )}
                </div>
                {match.last_message ? (
                  <p className="text-sm text-white/50 truncate">{match.last_message.content}</p>
                ) : (
                  <p className="text-sm text-primary-400">Say hello! 👋</p>
                )}
              </div>
              <CompatibilityScore score={match.compatibility_score} size={44} strokeWidth={3} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
