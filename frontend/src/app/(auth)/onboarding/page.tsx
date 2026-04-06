"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

const FITNESS_INTERESTS = [
  "Running", "Cycling", "Swimming", "Hiking", "Yoga",
  "CrossFit", "Weight Training", "Climbing", "Rowing", "Tennis",
];

const FITNESS_LEVELS = [
  { value: "beginner", label: "Beginner", desc: "Just getting started" },
  { value: "intermediate", label: "Intermediate", desc: "Regular workouts" },
  { value: "advanced", label: "Advanced", desc: "Training seriously" },
  { value: "elite", label: "Elite", desc: "Competitive athlete" },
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

  const toggleInterest = (i: string) => {
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  };

  const toggleGenderPref = (g: string) => {
    setGenderPref((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await api.profile.update({
        bio,
        gender,
        gender_preference: genderPref,
        fitness_interests: interests.map((i) => i.toLowerCase().replace(" ", "_")),
        fitness_level: fitnessLevel,
      } as never);
      router.push("/discover");
    } catch {
      // proceed anyway
      router.push("/discover");
    } finally {
      setLoading(false);
    }
  };

  const connectStrava = () => {
    api.fitness.connect("strava");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                s <= step ? "bg-primary-400" : "bg-white/10"
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">About You</h2>
              <p className="text-white/50 text-sm">Tell potential matches about yourself</p>
            </div>
            <textarea
              placeholder="Write a short bio..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-field h-32 resize-none"
              maxLength={500}
            />
            <div>
              <label className="text-sm text-white/60 mb-2 block">I am</label>
              <div className="flex gap-2">
                {["Male", "Female", "Non-binary"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g.toLowerCase())}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium transition-colors ${
                      gender === g.toLowerCase()
                        ? "bg-primary-400 text-white"
                        : "bg-white/5 text-white/60 border border-white/10"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-white/60 mb-2 block">Show me</label>
              <div className="flex gap-2">
                {["Male", "Female", "Everyone"].map((g) => (
                  <button
                    key={g}
                    onClick={() => {
                      if (g === "Everyone") {
                        setGenderPref(["male", "female", "non-binary"]);
                      } else {
                        toggleGenderPref(g.toLowerCase());
                      }
                    }}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium transition-colors ${
                      (g === "Everyone" && genderPref.length === 3) ||
                      (g !== "Everyone" && genderPref.includes(g.toLowerCase()))
                        ? "bg-primary-400 text-white"
                        : "bg-white/5 text-white/60 border border-white/10"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => setStep(2)} className="btn-primary w-full">
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Your Activities</h2>
              <p className="text-white/50 text-sm">What do you love doing?</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {FITNESS_INTERESTS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    interests.includes(i)
                      ? "bg-primary-400 text-white"
                      : "bg-white/5 text-white/60 border border-white/10"
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">
                Back
              </button>
              <button onClick={() => setStep(3)} className="btn-primary flex-1">
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Fitness Level</h2>
              <p className="text-white/50 text-sm">Where are you on your fitness journey?</p>
            </div>
            <div className="space-y-3">
              {FITNESS_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setFitnessLevel(level.value)}
                  className={`w-full p-4 rounded-xl text-left transition-colors ${
                    fitnessLevel === level.value
                      ? "bg-primary-400/20 border-primary-400 border"
                      : "bg-white/5 border border-white/10"
                  }`}
                >
                  <div className="font-semibold">{level.label}</div>
                  <div className="text-sm text-white/50">{level.desc}</div>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-secondary flex-1">
                Back
              </button>
              <button onClick={() => setStep(4)} className="btn-primary flex-1">
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Connect Your Tracker</h2>
              <p className="text-white/50 text-sm">
                Link your fitness tracker to verify your activity and get better matches
              </p>
            </div>

            <button
              onClick={connectStrava}
              className="w-full p-4 rounded-xl bg-[#FC4C02]/10 border border-[#FC4C02]/30 flex items-center gap-4 hover:bg-[#FC4C02]/20 transition-colors"
            >
              <svg className="w-8 h-8 text-[#FC4C02]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
              </svg>
              <div className="text-left">
                <div className="font-semibold text-[#FC4C02]">Connect Strava</div>
                <div className="text-sm text-white/50">Import your runs, rides, and more</div>
              </div>
            </button>

            <div className="space-y-3 opacity-50">
              {["Garmin", "Whoop", "Fitbit"].map((provider) => (
                <div
                  key={provider}
                  className="w-full p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-4"
                >
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-sm">
                    {provider[0]}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-white/60">{provider}</div>
                    <div className="text-sm text-white/30">Coming soon</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="btn-secondary flex-1">
                Back
              </button>
              <button onClick={handleFinish} disabled={loading} className="btn-primary flex-1">
                {loading ? "Saving..." : "Start Matching"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
