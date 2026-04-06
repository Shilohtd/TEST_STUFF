"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { api, FitnessConnection } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

const PROVIDERS = [
  {
    id: "strava",
    name: "Strava",
    desc: "Import your runs, rides, swims and more",
    color: "#FC4C02",
    available: true,
    icon: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
      </svg>
    ),
  },
  {
    id: "garmin",
    name: "Garmin",
    desc: "Sync your Garmin watch activities",
    color: "#007DC3",
    available: false,
    icon: <span className="text-sm font-bold">G</span>,
  },
  {
    id: "whoop",
    name: "Whoop",
    desc: "Connect recovery and strain data",
    color: "#44D62C",
    available: false,
    icon: <span className="text-sm font-bold">W</span>,
  },
  {
    id: "fitbit",
    name: "Fitbit",
    desc: "Import steps, heart rate, and workouts",
    color: "#00B0B9",
    available: false,
    icon: <span className="text-sm font-bold">F</span>,
  },
];

function SettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [connections, setConnections] = useState<FitnessConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");
  const [syncing, setSyncing] = useState(false);

  // Preferences
  const [maxDistance, setMaxDistance] = useState(25);
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(50);

  useEffect(() => {
    const connected = searchParams.get("connected");
    if (connected) {
      setSuccessMsg(`Successfully connected ${connected}!`);
      const timer = setTimeout(() => setSuccessMsg(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  useEffect(() => {
    api.fitness
      .connections()
      .then(setConnections)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const connectedProviders = new Set(connections.filter((c) => c.connected).map((c) => c.provider));

  const handleConnect = (provider: string) => {
    api.fitness.connect(provider);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api.fitness.summary();
      setSuccessMsg("Fitness data synced successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      // ignore
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-4 pb-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-white/60 transition-colors hover:text-white">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="mb-4 animate-slide-down rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
          {successMsg}
        </div>
      )}

      {/* Fitness Trackers */}
      <div className="card mb-4 p-6">
        <h3 className="mb-1 text-sm font-semibold text-white">Fitness Trackers</h3>
        <p className="mb-4 text-xs text-white/40">Connect your devices for better matching</p>

        <div className="space-y-3">
          {PROVIDERS.map((provider) => {
            const isConnected = connectedProviders.has(provider.id);
            return (
              <div
                key={provider.id}
                className={`flex items-center gap-3 rounded-xl p-3 transition-colors ${
                  provider.available ? "bg-white/5" : "bg-white/[0.02] opacity-50"
                }`}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${provider.color}20`, color: provider.color }}
                >
                  {provider.icon}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white">{provider.name}</div>
                  <div className="text-[11px] text-white/40">
                    {isConnected ? "Connected" : provider.available ? provider.desc : "Coming soon"}
                  </div>
                </div>
                {provider.available && (
                  isConnected ? (
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-400" />
                      <button
                        onClick={() =>
                          setConnections((prev) => prev.filter((c) => c.provider !== provider.id))
                        }
                        className="text-[11px] text-red-400/70 hover:text-red-400"
                      >
                        Disconnect
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => handleConnect(provider.id)} className="btn-primary py-1.5 px-4 text-xs">
                      Connect
                    </button>
                  )
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Sync */}
      <div className="card mb-4 p-6">
        <h3 className="mb-1 text-sm font-semibold text-white">Data Sync</h3>
        <p className="mb-4 text-xs text-white/40">
          Force a refresh of your fitness data from connected trackers
        </p>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="btn-secondary w-full text-sm"
        >
          {syncing ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Syncing...
            </span>
          ) : (
            "Sync Now"
          )}
        </button>
      </div>

      {/* Discovery Preferences */}
      <div className="card mb-4 p-6">
        <h3 className="mb-1 text-sm font-semibold text-white">Discovery Preferences</h3>
        <p className="mb-4 text-xs text-white/40">Adjust who you see in discover</p>

        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm text-white/70">Max Distance</label>
              <span className="text-sm font-medium text-primary-400">{maxDistance} km</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full accent-primary-400"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm text-white/70">Age Range</label>
              <span className="text-sm font-medium text-primary-400">
                {ageMin} - {ageMax}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={18}
                max={65}
                value={ageMin}
                onChange={(e) => setAgeMin(Math.min(Number(e.target.value), ageMax - 1))}
                className="flex-1 accent-primary-400"
              />
              <input
                type="range"
                min={18}
                max={65}
                value={ageMax}
                onChange={(e) => setAgeMax(Math.max(Number(e.target.value), ageMin + 1))}
                className="flex-1 accent-primary-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Account */}
      <div className="card mb-4 p-6">
        <h3 className="mb-4 text-sm font-semibold text-white">Account</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3">
            <div>
              <div className="text-sm text-white/70">Email</div>
              <div className="text-xs text-white/40">{user?.email || "Not set"}</div>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3">
            <div>
              <div className="text-sm text-white/70">Display Name</div>
              <div className="text-xs text-white/40">{user?.display_name || "Not set"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="py-4 text-center">
        <p className="mx-auto max-w-xs text-xs leading-relaxed text-white/25">
          Your fitness data is encrypted at rest and only shared with matches as aggregate fitness badges.
          We never share your raw activity data with other users.
        </p>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[80vh] items-center justify-center text-white/50">Loading...</div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
