"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { api, FitnessConnection } from "@/lib/api";

function SettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [connections, setConnections] = useState<FitnessConnection[]>([]);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const connected = searchParams.get("connected");
    if (connected) {
      setSuccessMsg(`Successfully connected ${connected}!`);
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  }, [searchParams]);

  useEffect(() => {
    api.fitness.connections().then(setConnections).catch(() => {});
  }, []);

  const connectedProviders = new Set(connections.map((c) => c.provider));

  const handleConnect = (provider: string) => {
    api.fitness.connect(provider);
  };

  const handleDisconnect = async (provider: string) => {
    try {
      await api.fitness.connections(); // Just reload
      setConnections((prev) => prev.filter((c) => c.provider !== provider));
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-white/60 hover:text-white">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 text-green-400 text-sm mb-4">
          {successMsg}
        </div>
      )}

      {/* Fitness Trackers */}
      <div className="card p-6 mb-4">
        <h3 className="font-semibold mb-4">Fitness Trackers</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
            <div className="w-10 h-10 bg-[#FC4C02]/20 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-[#FC4C02]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium">Strava</div>
              <div className="text-xs text-white/40">
                {connectedProviders.has("strava") ? "Connected" : "Connect your runs and rides"}
              </div>
            </div>
            {connectedProviders.has("strava") ? (
              <button
                onClick={() => handleDisconnect("strava")}
                className="text-xs text-red-400 hover:underline"
              >
                Disconnect
              </button>
            ) : (
              <button onClick={() => handleConnect("strava")} className="btn-primary text-xs py-1.5 px-3">
                Connect
              </button>
            )}
          </div>

          {["Garmin", "Whoop", "Fitbit"].map((provider) => (
            <div key={provider} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 opacity-50">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-sm font-bold text-white/40">
                {provider[0]}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-white/60">{provider}</div>
                <div className="text-xs text-white/30">Coming soon</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sync */}
      <div className="card p-6 mb-4">
        <h3 className="font-semibold mb-2">Data Sync</h3>
        <p className="text-xs text-white/40 mb-4">
          Force a refresh of your fitness data from connected trackers
        </p>
        <button
          onClick={() => api.fitness.summary().catch(() => {})}
          className="btn-secondary w-full text-sm"
        >
          Sync Now
        </button>
      </div>

      {/* Privacy note */}
      <div className="text-center py-4">
        <p className="text-xs text-white/30 max-w-xs mx-auto">
          Your fitness data is encrypted at rest and only shared with matches as aggregate badges.
          We never share your raw activity data.
        </p>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[80vh] text-white/50">Loading...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
