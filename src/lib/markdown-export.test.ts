import { describe, expect, it } from "vitest";
import { buildAchievementReport } from "./achievements";
import { generateAchievementsMarkdown } from "./markdown-export";
import type { GitHubRepo, GitHubUser } from "@/types/github";

const user: GitHubUser = {
  login: "sandrosyahmed",
  name: "sandrosyahmed",
  avatar_url: "https://avatars.githubusercontent.com/u/119260083",
  html_url: "https://github.com/sandrosyahmed",
  bio: null,
  company: null,
  location: null,
  blog: null,
  public_repos: 1,
  followers: 80,
  following: 5,
  created_at: "2022-01-01T00:00:00Z",
};

const repos: GitHubRepo[] = [
  {
    id: 1,
    name: "github-achievements-hub",
    full_name: "sandrosyahmed/github-achievements-hub",
    html_url: "https://github.com/sandrosyahmed/github-achievements-hub",
    description: "Tracker",
    stargazers_count: 16,
    forks_count: 2,
    language: "TypeScript",
    fork: false,
    updated_at: "2026-12-28T00:00:00Z",
  },
];

describe("generateAchievementsMarkdown", () => {
  it("renders profile badges and achievement progress table", () => {
    const report = buildAchievementReport(user, repos, 4);
    const md = generateAchievementsMarkdown(report);

    expect(md).toContain("@sandrosyahmed");
    expect(md).toContain("| **Pull Shark** | Bronze | 4 / 16 |");
    expect(md).toContain("| **Starstruck** | Bronze | 16 / 128 |");
    expect(md).toContain("Merged%20PRs-4");
  });
});
