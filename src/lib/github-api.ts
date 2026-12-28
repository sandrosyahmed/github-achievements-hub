import type {
  GitHubRepo,
  GitHubUser,
  ProfileAchievementReport,
} from "@/types/github";
import { buildAchievementReport } from "./achievements";

const GITHUB_API_BASE = "https://api.github.com";

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
    },
  });

  if (response.status === 404) {
    throw new Error("GitHub user not found. Double-check the username.");
  }
  if (response.status === 403) {
    throw new Error(
      "GitHub API rate limit reached for unauthenticated requests. Try again in a few minutes.",
    );
  }
  if (!response.ok) {
    throw new Error(`GitHub API error (${response.status}).`);
  }

  return (await response.json()) as T;
}

export async function fetchGitHubProfileReport(
  rawUsername: string,
): Promise<ProfileAchievementReport> {
  const username = rawUsername.trim().replace(/^@/, "");
  if (!username) {
    throw new Error("Please enter a GitHub username.");
  }

  const [user, repos, mergedPrSearch] = await Promise.all([
    fetchJson<GitHubUser>(`${GITHUB_API_BASE}/users/${encodeURIComponent(username)}`),
    fetchJson<GitHubRepo[]>(
      `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    ),
    fetchJson<{ total_count: number }>(
      `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(`author:${username} type:pr is:merged`)}&per_page=1`,
    ).catch(() => ({ total_count: 0 })),
  ]);

  return buildAchievementReport(user, repos, mergedPrSearch.total_count ?? 0);
}
