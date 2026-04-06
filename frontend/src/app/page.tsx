"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/5 bg-dark-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-400">
              <span className="text-lg font-bold text-white">R</span>
            </div>
            <span className="text-xl font-bold text-white">RunClub</span>
          </div>
          <div className="flex items-center gap-3">
            {!isLoading &&
              (isAuthenticated ? (
                <Link href="/discover" className="btn-primary">
                  Open App
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn-ghost">
                    Log In
                  </Link>
                  <Link href="/register" className="btn-primary">
                    Get Started
                  </Link>
                </>
              ))}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-primary-400/10 blur-[120px]" />
          <div className="absolute -bottom-1/4 -right-1/4 h-[500px] w-[500px] rounded-full bg-primary-500/10 blur-[100px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-400/20 bg-primary-400/10 px-4 py-1.5 text-sm font-medium text-primary-300">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-primary-400" />
            Powered by your real fitness data
          </div>

          <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl md:text-7xl">
            Find Someone Who
            <br />
            <span className="bg-gradient-to-r from-primary-300 to-primary-500 bg-clip-text text-transparent">
              Matches Your Pace
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-white/60 sm:text-xl">
            RunClub connects you with people who share your passion for fitness. Link your Strava,
            see real workout data, and match with someone who actually keeps up.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register" className="btn-primary px-8 py-4 text-base">
              Start Matching Free
            </Link>
            <Link href="#how-it-works" className="btn-secondary px-8 py-4 text-base">
              See How It Works
            </Link>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-8 text-sm text-white/40">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-primary-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
              <span>50K+ Athletes</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-primary-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span>12K+ Matches</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-primary-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
              <span>4.8 Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">How RunClub Works</h2>
            <p className="text-lg text-white/50">Three steps to finding your perfect workout partner</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            <div className="card p-8 transition-all duration-300 hover:border-primary-400/20">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-400/10 text-primary-400">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-9.86a4.5 4.5 0 00-6.364 0l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                  />
                </svg>
              </div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary-400">Step 01</div>
              <h3 className="mb-3 text-xl font-bold text-white">Connect Your Tracker</h3>
              <p className="text-sm leading-relaxed text-white/50">
                Link your Strava, Garmin, Whoop, or Fitbit. We use your real workout data to find compatible matches.
              </p>
            </div>
            <div className="card p-8 transition-all duration-300 hover:border-primary-400/20">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-400/10 text-primary-400">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                  />
                </svg>
              </div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary-400">Step 02</div>
              <h3 className="mb-3 text-xl font-bold text-white">See Real Compatibility</h3>
              <p className="text-sm leading-relaxed text-white/50">
                Our algorithm compares fitness levels, activity types, schedules, and goals to calculate true
                compatibility.
              </p>
            </div>
            <div className="card p-8 transition-all duration-300 hover:border-primary-400/20">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-400/10 text-primary-400">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
              </div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary-400">Step 03</div>
              <h3 className="mb-3 text-xl font-bold text-white">Match & Meet Up</h3>
              <p className="text-sm leading-relaxed text-white/50">
                Swipe on profiles backed by real data. When you match, plan a run together. No more catfishing, just
                real athletes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Fitness Providers */}
      <section className="border-y border-white/5 px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-8 text-sm font-medium uppercase tracking-wider text-white/40">
            Integrates with your favorite fitness apps
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 text-white/30">
            {[
              { name: "Strava", letter: "S", color: "text-orange-500" },
              { name: "Garmin", letter: "G", color: "text-blue-400" },
              { name: "Whoop", letter: "W", color: "text-green-400" },
              { name: "Fitbit", letter: "F", color: "text-teal-400" },
            ].map((p) => (
              <div key={p.name} className="flex items-center gap-2 text-lg font-bold">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-2xl">
                  <span className={p.color}>{p.letter}</span>
                </div>
                <span>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">Ready to Find Your Match?</h2>
          <p className="mb-8 text-lg text-white/50">
            Join thousands of athletes already finding meaningful connections through shared fitness goals.
          </p>
          <Link href="/register" className="btn-primary px-10 py-4 text-base">
            Create Your Profile
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-white/30 sm:flex-row">
          <span>RunClub 2026. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white/60">
              Privacy
            </a>
            <a href="#" className="hover:text-white/60">
              Terms
            </a>
            <a href="#" className="hover:text-white/60">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
