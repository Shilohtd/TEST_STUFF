"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

const FITNESS_INTERESTS = [
  "Running",
  "Cycling",
  "Swimming",
  "Hiking",
  "Yoga",
  "CrossFit",
  "Weight Training",
  "Climbing",
  "Rowing",
  "Tennis",
  "Boxing",
  "Pilates",
];

const FITNESS_LEVELS = [
  { value: "beginner", label: "Beginner", desc: "Just getting started on my fitness journey", icon: "🌱" },
  { value: "intermediate", label: "Intermediate", desc: "Regular workouts, building consistency", icon: "💪" },
  { value: "advanced", label: "Advanced", desc: "Training seriously, pushing my limits", icon: "🔥" },
  { value: "elite", label: "Elite", desc: "Competitive athlete, peak performance", icon: "🏆" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("");
  const [genderPref, setGenderPref] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [fitnessLevel, setFitnessLevel] = useState("");
  const [loading, setLoading] = useState(false);

  const totalSteps = 4;

  const toggleInterest = (i: string) => {
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await api.profile.update({
        bio,
        preferred_activities: interests.map((i) => i.toLowerCase().replace(/ /g, "_")),
        fitness_level: fitnessLevel,
      } as never);
      router.push("/discover");
    } catch {
      router.push("/discover");
    } finally {
      setLoading(false);
    }
  };

  const connectStrava = () => {
    api.fitness.connect("strava");
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return bio.length >= 10 && gender;
      case 2:
        return interests.length >= 1;
      case 3:
        return fitnessLevel !== "";
      default:
        return true;
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-6">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -left-1/4 top-1/4 h-[400px] w-[400px] rounded-full bg-primary-400/5 blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Progress bar */}
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs text-white/30">
            Step {step} of {totalSteps}
          </span>
          <button
            onClick={() => router.push("/discover")}
            className="text-xs text-white/30 hover:text-white/50"
          >
            Skip for now
          </button>
        </div>
        <div className="mb-8 flex gap-1.5">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                s <= step ? "bg-primary-400" : "bg-white/10"
              }`}
            />
          ))}
        </div>

        {/* Step 1: About You */}
        {step === 1 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-white">Tell us about yourself</h2>
              <p className="text-sm text-white/50">Help potential matches get to know you</p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-white/70">Bio</label>
              <textarea
                placeholder="I'm a morning runner who loves trail running on weekends..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="input-field h-28 resize-none"
                maxLength={500}
              />
              <div className="mt-1 text-right text-[11px] text-white/25">{bio.length}/500</div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">I am</label>
              <div className="flex gap-2">
                {["Male", "Female", "Non-binary"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g.toLowerCase())}
                    className={`flex-1 rounded-xl py-3 text-sm font-medium transition-all ${
                      gender === g.toLowerCase()
                        ? "bg-primary-400 text-white shadow-lg shadow-primary-400/20"
                        : "border border-white/10 bg-white/5 text-white/60 hover:bg-white/10"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">Show me</label>
              <div className="flex gap-2">
                {["Male", "Female", "Everyone"].map((g) => {
                  const isSelected =
                    g === "Everyone"
                      ? genderPref.length >= 3
                      : genderPref.includes(g.toLowerCase());
                  return (
                    <button
                      key={g}
                      onClick={() => {
                        if (g === "Everyone") {
                          setGenderPref(["male", "female", "non-binary"]);
                        } else {
                          const val = g.toLowerCase();
                          setGenderPref((prev) =>
                            prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
                          );
                        }
                      }}
                      className={`flex-1 rounded-xl py-3 text-sm font-medium transition-all ${
                        isSelected
                          ? "bg-primary-400 text-white shadow-lg shadow-primary-400/20"
                          : "border border-white/10 bg-white/5 text-white/60 hover:bg-white/10"
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!canProceed()}
              className="btn-primary w-full py-3.5"
            >
              Continue
            </button>
          </div>
        )}

        {/* Step 2: Activities */}
        {step === 2 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-white">Your activities</h2>
              <p className="text-sm text-white/50">
                Select what you love doing (pick at least one)
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FITNESS_INTERESTS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className={`rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                    interests.includes(i)
                      ? "bg-primary-400 text-white shadow-lg shadow-primary-400/20"
                      : "border border-white/10 bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>

            {interests.length > 0 && (
              <p className="text-xs text-white/30">{interests.length} selected</p>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!canProceed()}
                className="btn-primary flex-1"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Fitness Level */}
        {step === 3 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-white">Fitness level</h2>
              <p className="text-sm text-white/50">Where are you on your fitness journey?</p>
            </div>

            <div className="space-y-3">
              {FITNESS_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setFitnessLevel(level.value)}
                  className={`w-full rounded-xl p-4 text-left transition-all ${
                    fitnessLevel === level.value
                      ? "border border-primary-400 bg-primary-400/10 shadow-lg shadow-primary-400/10"
                      : "border border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{level.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{level.label}</div>
                      <div className="text-xs text-white/50">{level.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-secondary flex-1">
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                disabled={!canProceed()}
                className="btn-primary flex-1"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Connect Tracker */}
        {step === 4 && (
          <div className="animate-fade-in space-y-6">
            <div>
              <h2 className="mb-1 text-2xl font-bold text-white">Connect your tracker</h2>
              <p className="text-sm text-white/50">
                Link your fitness tracker to verify your activity and unlock better matches
              </p>
            </div>

            {/* Strava - primary CTA */}
            <button
              onClick={connectStrava}
              className="group flex w-full items-center gap-4 rounded-xl border border-[#FC4C02]/30 bg-[#FC4C02]/10 p-4 transition-all hover:bg-[#FC4C02]/20"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FC4C02]/20">
                <svg className="h-6 w-6 text-[#FC4C02]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
                </svg>
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-[#FC4C02]">Connect Strava</div>
                <div className="text-xs text-white/50">Import your runs, rides, swims and more</div>
              </div>
              <svg
                className="h-5 w-5 text-white/20 transition-transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Other providers (coming soon) */}
            <div className="space-y-3">
              {[
                { name: "Garmin", color: "#007DC3" },
                { name: "Whoop", color: "#44D62C" },
                { name: "Fitbit", color: "#00B0B9" },
              ].map((provider) => (
                <div
                  key={provider.name}
                  className="flex items-center gap-4 rounded-xl bg-white/[0.03] p-4 opacity-40"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold"
                    style={{ backgroundColor: `${provider.color}15`, color: provider.color }}
                  >
                    {provider.name[0]}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-white/60">{provider.name}</div>
                    <div className="text-xs text-white/30">Coming soon</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="btn-secondary flex-1">
                Back
              </button>
              <button onClick={handleFinish} disabled={loading} className="btn-primary flex-1">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Saving...
                  </span>
                ) : (
                  "Start Matching"
                )}
              </button>
            </div>

            <p className="text-center text-xs text-white/25">
              You can always connect trackers later in Settings
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
