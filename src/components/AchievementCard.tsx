"use client";

import type { AchievementProgress, AchievementTier } from "@/types/github";
import {
  Award,
  Brain,
  GitPullRequest,
  Heart,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";

const TIER_STYLES: Record<
  AchievementTier,
  { badge: string; bar: string; border: string; label: string }
> = {
  locked: {
    badge: "bg-slate-800 text-slate-300 border-slate-700",
    bar: "bg-slate-600",
    border: "border-slate-800 hover:border-slate-700",
    label: "Locked",
  },
  bronze: {
    badge: "bg-amber-950/70 text-amber-300 border-amber-700/60",
    bar: "bg-amber-500",
    border: "border-amber-800/50 hover:border-amber-700/70",
    label: "Bronze",
  },
  silver: {
    badge: "bg-slate-800/90 text-slate-100 border-slate-400/50",
    bar: "bg-slate-300",
    border: "border-slate-500/50 hover:border-slate-400/70",
    label: "Silver",
  },
  gold: {
    badge: "bg-yellow-950/70 text-yellow-300 border-yellow-500/60",
    bar: "bg-yellow-400",
    border: "border-yellow-600/50 hover:border-yellow-500/80",
    label: "Gold",
  },
};

function AchievementIcon({ id }: { id: AchievementProgress["id"] }) {
  const cls = "h-5 w-5 text-emerald-400";
  switch (id) {
    case "pull-shark":
      return <GitPullRequest className={cls} />;
    case "starstruck":
      return <Star className={cls} />;
    case "yolo":
      return <Sparkles className={cls} />;
    case "quickdraw":
      return <Zap className={cls} />;
    case "pair-extraordinaire":
      return <Users className={cls} />;
    case "galaxy-brain":
      return <Brain className={cls} />;
    case "public-sponsor":
      return <Heart className={cls} />;
    default:
      return <Award className={cls} />;
  }
}

export function AchievementCard({
  achievement,
}: {
  achievement: AchievementProgress;
}) {
  const style = TIER_STYLES[achievement.tier];

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border bg-[#161b22] p-5 transition-colors ${style.border}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0d1117] border border-slate-800">
              <AchievementIcon id={achievement.id} />
            </div>
            <div>
              <h3 className="font-semibold text-white">{achievement.name}</h3>
              <p className="text-xs text-slate-400">{achievement.tagline}</p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badge}`}
          >
            {style.label}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          {achievement.howToEarn}
        </p>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
          <span>
            {achievement.trackableViaPublicApi &&
            achievement.currentValue !== null
              ? `Current: ${achievement.currentValue.toLocaleString()}`
              : achievement.tier !== "locked"
                ? "Detected via PR history"
                : "Verify on GitHub profile"}
          </span>
          <span>
            {achievement.nextThreshold !== null
              ? `Next tier: ${achievement.nextThreshold.toLocaleString()}`
              : "Max tier reached"}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0d1117]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
            style={{ width: `${achievement.progressPercent}%` }}
          />
        </div>
      </div>
    </article>
  );
}
