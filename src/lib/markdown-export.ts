import type { ProfileAchievementReport } from "@/types/github";

const TIER_EMOJI: Record<string, string> = {
  gold: "Gold",
  silver: "Silver",
  bronze: "Bronze",
  locked: "In Progress",
};

export function generateAchievementsMarkdown(
  report: ProfileAchievementReport,
): string {
  const login = report.user.login;
  const rows = report.achievements.map((a) => {
    const progress =
      a.currentValue !== null
        ? a.nextThreshold !== null
          ? `${a.currentValue} / ${a.nextThreshold}`
          : `${a.currentValue} (Max)`
        : "Check Profile";
    return `| **${a.name}** | ${TIER_EMOJI[a.tier] ?? a.tier} | ${progress} |`;
  });

  return [
    `## GitHub Achievements — [@${login}](https://github.com/${login}?tab=achievements)`,
    "",
    `![Followers](https://img.shields.io/github/followers/${login}?style=flat-square) ![Stars](https://img.shields.io/badge/Total%20Stars-${report.totalStars}-yellow?style=flat-square) ![Merged PRs](https://img.shields.io/badge/Merged%20PRs-${report.mergedPrCount}-brightgreen?style=flat-square)`,
    "",
    "| Achievement | Tier | Progress |",
    "| :--- | :--- | :--- |",
    ...rows,
    "",
    `_Generated with [GitHub Achievements Hub](https://github.com/sandrosyahmed/github-achievements-hub)_`,
  ].join("\n");
}
