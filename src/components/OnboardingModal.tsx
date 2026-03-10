"use client";

import React, { useState } from "react";
import { X, ChevronRight, ChevronLeft, Zap, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import { Category } from "@/lib/types";
import { Button } from "./ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";
import { signIn } from "next-auth/react";
import {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users,
};

const AGE_GROUPS = [
  { label: "Under 18", value: 15, description: "Curated for younger readers" },
  { label: "18 – 24", value: 21, description: "Young adult perspective" },
  { label: "25 – 34", value: 29, description: "Millennial focus" },
  { label: "35 – 49", value: 42, description: "Professional & family" },
  { label: "50+", value: 55, description: "Seasoned reader" },
];

export function OnboardingModal() {
  const { isOnboarding, setOnboarding, isLoggedIn, createGuestProfile, saveInterests, saveAge } = useAuthUser();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [selectedAge, setSelectedAge] = useState<number | undefined>();
  const [selectedInterests, setSelectedInterests] = useState<Category[]>([]);

  if (!isOnboarding) return null;

  const toggleInterest = (cat: Category) => {
    setSelectedInterests(prev =>
      prev.includes(cat) ? prev.filter(i => i !== cat) : [...prev, cat]
    );
  };

  const handleComplete = async () => {
    if (isLoggedIn) {
      if (selectedAge) await saveAge(selectedAge);
      await saveInterests(selectedInterests);
      // Mark onboarded in DB
      await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ onboarded: true }),
      });
      setOnboarding(false);
    } else {
      if (!name.trim()) return;
      createGuestProfile(name.trim(), selectedAge, selectedInterests);
    }
  };

  const handleSkip = () => {
    if (isLoggedIn) {
      fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ onboarded: true }),
      });
      setOnboarding(false);
    } else {
      createGuestProfile("Reader", undefined, []);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOnboarding(false)} />

      <div className="relative w-full max-w-lg bg-white dark:bg-gray-950 rounded-3xl shadow-2xl shadow-black/30 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-100 dark:bg-gray-800">
          <div
            className="h-full bg-blue-600 transition-all duration-500 rounded-full"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <button
          onClick={() => setOnboarding(false)}
          className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-8 pt-10 pb-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
                  <Zap className="w-7 h-7 text-white fill-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to NewsWave</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                  Your personal news stream from the world's best sources. Let's set up your profile.
                </p>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Your name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && name.trim() && setStep(2)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  autoFocus
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={handleSkip}
                >
                  Skip setup
                </Button>
                <Button
                  className="flex-1"
                  disabled={!name.trim()}
                  onClick={() => setStep(2)}
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  How old are you?
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  We'll tailor content to your age group. Optional.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {AGE_GROUPS.map(group => (
                  <button
                    key={group.value}
                    onClick={() => setSelectedAge(group.value)}
                    className={cn(
                      "flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all",
                      selectedAge === group.value
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    )}
                  >
                    <div>
                      <p className={cn(
                        "text-sm font-semibold",
                        selectedAge === group.value ? "text-blue-700 dark:text-blue-400" : "text-gray-800 dark:text-gray-200"
                      )}>{group.label}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{group.description}</p>
                    </div>
                    {selectedAge === group.value && (
                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)}>
                  <ChevronLeft className="w-4 h-4" /> Back
                </Button>
                <Button className="flex-1" onClick={() => setStep(3)}>
                  Continue <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  What interests you?
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Pick topics to personalize your feed. Select as many as you like.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {CATEGORIES.filter(c => c.id !== "top").map(cat => {
                  const Icon = ICON_MAP[cat.icon];
                  const selected = selectedInterests.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => toggleInterest(cat.id)}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all",
                        selected
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      )}
                    >
                      {Icon && <Icon className={cn("w-4 h-4 flex-shrink-0", selected ? "text-blue-600" : cat.color)} />}
                      <span className={cn(
                        "text-sm font-medium",
                        selected ? "text-blue-700 dark:text-blue-400" : "text-gray-700 dark:text-gray-300"
                      )}>{cat.label}</span>
                      {selected && (
                        <Check className="w-3 h-3 text-blue-600 ml-auto flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(2)}>
                  <ChevronLeft className="w-4 h-4" /> Back
                </Button>
                <Button className="flex-1" onClick={handleComplete}>
                  <Zap className="w-4 h-4" /> Start Reading
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
