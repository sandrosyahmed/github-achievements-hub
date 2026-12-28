import { describe, expect, it } from "vitest";
import {
  aggregateLanguages,
  buildAchievementReport,
  computeTier,
} from "./achievements";
import type { GitHubRepo, GitHubUser } from "@/types/github";

const mockUser: GitHubUser = {
  login: "sandrosyahmed",
  name: "Sandro",
  avatar_url: "https://avatars.githubusercontent.com/u/119260083",
  html_url: "https://github.com/sandrosyahmed",
  bio: "Builder",
  company: null,
  location: null,
  blog: null,
  public_repos: 3,
  followers: 80,
  following: 10,
  created_at: "2022-01-01T00:00:00Z",
};

const mockRepos: GitHubRepo[] = [
  {
    id: 1,
    name: "alpha",
    full_name: "sandrosyahmed/alpha",
    html_url: "https://github.com/sandrosyahmed/alpha",
    description: "Main app",
    stargazers_count: 24,
    forks_count: 5,
    language: "TypeScript",
    fork: false,
    updated_at: "2026-12-28T00:00:00Z",
  },
  {
    id: 2,
    name: "beta",
    full_name: "sandrosyahmed/beta",
    html_url: "https://github.com/sandrosyahmed/beta",
    description: "Tool",
    stargazers_count: 4,
    forks_count: 1,
    language: "TypeScript",
    fork: false,
    updated_at: "2026-12-27T00:00:00Z",
  },
  {
    id: 3,
    name: "forked-repo",
    full_name: "sandrosyahmed/forked-repo",
    html_url: "https://github.com/sandrosyahmed/forked-repo",
    description: "Fork",
    stargazers_count: 999,
    forks_count: 200,
    language: "Rust",
    fork: true,
    updated_at: "2026-12-26T00:00:00Z",
  },
];

describe("computeTier", () => {
  const thresholds = { bronze: 2, silver: 16, gold: 128 };

  it("returns locked below bronze", () => {
    expect(computeTier(1, thresholds)).toEqual({
      tier: "locked",
      nextThreshold: 2,
      progressPercent: 50,
    });
  });

  it("returns bronze between bronze and silver", () => {
    expect(computeTier(8, thresholds)).toEqual({
      tier: "bronze",
      nextThreshold: 16,
      progressPercent: 50,
    });
  });

  it("returns silver between silver and gold", () => {
    expect(computeTier(64, thresholds)).toEqual({
      tier: "silver",
      nextThreshold: 128,
      progressPercent: 50,
    });
  });

  it("returns gold at or above gold threshold", () => {
    expect(computeTier(128, thresholds)).toEqual({
      tier: "gold",
      nextThreshold: null,
      progressPercent: 100,
    });
  });
});

describe("aggregateLanguages", () => {
  it("ignores forks and computes percentage shares", () => {
    const result = aggregateLanguages(mockRepos);
    expect(result).toEqual([
      { language: "TypeScript", count: 2, sharePercent: 100 },
    ]);
  });
});

describe("buildAchievementReport", () => {
  it("computes owned repo totals and achievement tiers accurately", () => {
    const report = buildAchievementReport(mockUser, mockRepos, 18);
    expect(report.totalStars).toBe(28);
    expect(report.totalForks).toBe(6);
    expect(report.maxRepoStars).toBe(24);

    const pullShark = report.achievements.find((a) => a.id === "pull-shark");
    expect(pullShark?.tier).toBe("silver");

    const starstruck = report.achievements.find((a) => a.id === "starstruck");
    expect(starstruck?.tier).toBe("bronze");
  });
});
