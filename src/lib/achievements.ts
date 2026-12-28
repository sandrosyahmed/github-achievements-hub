import type {
  AchievementProgress,
  AchievementTier,
  GitHubRepo,
  GitHubUser,
  LanguageStat,
  ProfileAchievementReport,
} from "@/types/github";

export function computeTier(
  value: number,
  thresholds: { bronze: number; silver?: number; gold?: number },
): { tier: AchievementTier; nextThreshold: number | null; progressPercent: number } {
  if (thresholds.gold !== undefined && value >= thresholds.gold) {
    return { tier: "gold", nextThreshold: null, progressPercent: 100 };
  }
  if (thresholds.silver !== undefined && value >= thresholds.silver) {
    const next = thresholds.gold ?? null;
    const pct = next ? Math.min(100, Math.round((value / next) * 100)) : 100;
    return { tier: "silver", nextThreshold: next, progressPercent: pct };
  }
  if (value >= thresholds.bronze) {
    const next = thresholds.silver ?? null;
    const pct = next ? Math.min(100, Math.round((value / next) * 100)) : 100;
    return { tier: "bronze", nextThreshold: next, progressPercent: pct };
  }

  const pct =
    thresholds.bronze > 0
      ? Math.min(99, Math.round((value / thresholds.bronze) * 100))
      : 0;
  return {
    tier: "locked",
    nextThreshold: thresholds.bronze,
    progressPercent: pct,
  };
}

export function aggregateLanguages(repos: GitHubRepo[]): LanguageStat[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.fork && repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  }
  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);
  if (total === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([language, count]) => ({
      language,
      count,
      sharePercent: Math.round((count / total) * 100),
    }));
}

export function buildAchievementReport(
  user: GitHubUser,
  repos: GitHubRepo[],
  mergedPrCount: number,
): ProfileAchievementReport {
  const ownedRepos = repos.filter((r) => !r.fork);
  const totalStars = ownedRepos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = ownedRepos.reduce((sum, r) => sum + r.forks_count, 0);
  const maxRepoStars = ownedRepos.reduce(
    (max, r) => Math.max(max, r.stargazers_count),
    0,
  );

  const topRepos = [...ownedRepos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6);

  const pullSharkThresholds = { bronze: 2, silver: 16, gold: 128 };
  const pullShark = computeTier(mergedPrCount, pullSharkThresholds);

  const starstruckThresholds = { bronze: 16, silver: 128, gold: 512 };
  const starstruck = computeTier(maxRepoStars, starstruckThresholds);

  const achievements: AchievementProgress[] = [
    {
      id: "pull-shark",
      name: "Pull Shark",
      tagline: "Opened pull requests that have been merged",
      howToEarn:
        "Create feature branches, open pull requests, and merge them into main (Bronze: 2, Silver: 16, Gold: 128).",
      tier: pullShark.tier,
      currentValue: mergedPrCount,
      nextThreshold: pullShark.nextThreshold,
      progressPercent: pullShark.progressPercent,
      trackableViaPublicApi: true,
      thresholds: pullSharkThresholds,
    },
    {
      id: "starstruck",
      name: "Starstruck",
      tagline: "Created a repository that has many stars",
      howToEarn:
        "Build and share a useful public repository to reach 16 stars (Bronze), 128 (Silver), or 512 (Gold).",
      tier: starstruck.tier,
      currentValue: maxRepoStars,
      nextThreshold: starstruck.nextThreshold,
      progressPercent: starstruck.progressPercent,
      trackableViaPublicApi: true,
      thresholds: starstruckThresholds,
    },
    {
      id: "yolo",
      name: "YOLO",
      tagline: "Merged a pull request without code review",
      howToEarn:
        "Open a pull request on a repository you maintain and merge it directly without a formal review.",
      tier: mergedPrCount >= 1 ? "bronze" : "locked",
      currentValue: mergedPrCount >= 1 ? 1 : 0,
      nextThreshold: mergedPrCount >= 1 ? null : 1,
      progressPercent: mergedPrCount >= 1 ? 100 : 0,
      trackableViaPublicApi: false,
      thresholds: { bronze: 1 },
    },
    {
      id: "quickdraw",
      name: "Quickdraw",
      tagline: "Closed an issue or pull request within 5 minutes",
      howToEarn:
        "Open an issue or pull request and close it cleanly within 5 minutes of creation.",
      tier: "locked",
      currentValue: null,
      nextThreshold: 1,
      progressPercent: 0,
      trackableViaPublicApi: false,
      thresholds: { bronze: 1 },
    },
    {
      id: "pair-extraordinaire",
      name: "Pair Extraordinaire",
      tagline: "Co-authored commits on a merged pull request",
      howToEarn:
        "Include a 'Co-authored-by: Name <email>' trailer with another GitHub user on a commit in a merged PR.",
      tier: "locked",
      currentValue: null,
      nextThreshold: 1,
      progressPercent: 0,
      trackableViaPublicApi: false,
      thresholds: { bronze: 1, silver: 10, gold: 24 },
    },
    {
      id: "galaxy-brain",
      name: "Galaxy Brain",
      tagline: "Answered discussions with accepted answers",
      howToEarn:
        "Answer questions in GitHub Discussions on open-source repos and have your answers marked as accepted (Bronze: 2).",
      tier: "locked",
      currentValue: null,
      nextThreshold: 2,
      progressPercent: 0,
      trackableViaPublicApi: false,
      thresholds: { bronze: 2, silver: 8, gold: 16 },
    },
    {
      id: "public-sponsor",
      name: "Public Sponsor",
      tagline: "Sponsored open-source work via GitHub Sponsors",
      howToEarn:
        "Support an open-source maintainer through GitHub Sponsors publicly.",
      tier: "locked",
      currentValue: null,
      nextThreshold: 1,
      progressPercent: 0,
      trackableViaPublicApi: false,
      thresholds: { bronze: 1 },
    },
  ];

  return {
    user,
    totalStars,
    totalForks,
    maxRepoStars,
    mergedPrCount,
    topRepos,
    topLanguages: aggregateLanguages(repos),
    achievements,
    fetchedAt: new Date().toISOString(),
  };
}
