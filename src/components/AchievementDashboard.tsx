"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  GitFork,
  GitPullRequest,
  Loader2,
  Search,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { fetchGitHubProfileReport } from "@/lib/github-api";
import { generateAchievementsMarkdown } from "@/lib/markdown-export";
import type { ProfileAchievementReport } from "@/types/github";
import { AchievementCard } from "./AchievementCard";
import { AchievementPlaybook } from "./AchievementPlaybook";

const DEFAULT_USERNAME = "sandrosyahmed";

export function AchievementDashboard() {
  const [query, setQuery] = useState(DEFAULT_USERNAME);
  const [report, setReport] = useState<ProfileAchievementReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(generateAchievementsMarkdown(report));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadProfile = useCallback(async (username: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGitHubProfileReport(username);
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load GitHub profile.",
      );
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialUser = params.get("user")?.trim() || DEFAULT_USERNAME;
    setQuery(initialUser);
    void loadProfile(initialUser);
  }, [loadProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().replace(/^@/, "");
    if (cleaned) {
      const url = new URL(window.location.href);
      url.searchParams.set("user", cleaned);
      window.history.replaceState({}, "", url.toString());
    }
    void loadProfile(query);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <header className="flex flex-col gap-6 border-b border-slate-800 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3 py-1 text-xs font-medium text-emerald-300">
            <Trophy className="h-3.5 w-3.5" />
            GitHub Achievements Hub
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Profile &amp; Achievement Tracker
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Inspect live GitHub stats, track Bronze/Silver/Gold tiers for
            earnable badges, and see your fastest path to the next achievement.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex w-full gap-2 md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="GitHub username..."
              aria-label="GitHub username"
              className="w-full rounded-lg border border-slate-700 bg-[#161b22] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Track"}
          </button>
        </form>
      </header>

      {error && (
        <div className="mt-8 rounded-xl border border-red-800/70 bg-red-950/40 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading && !report && (
        <div className="mt-16 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <p className="text-sm">Fetching GitHub profile and repositories...</p>
        </div>
      )}

      {report && (
        <div className="mt-8 space-y-10">
          {/* Profile Summary */}
          <section className="rounded-2xl border border-slate-800 bg-[#161b22] p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <img
                  src={report.user.avatar_url}
                  alt={report.user.login}
                  className="h-16 w-16 rounded-full border-2 border-slate-700"
                />
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {report.user.name || report.user.login}
                  </h2>
                  <p className="text-sm text-slate-400">@{report.user.login}</p>
                  {report.user.bio && (
                    <p className="mt-1 text-sm text-slate-300">
                      {report.user.bio}
                    </p>
                  )}
                </div>
              </div>

              <a
                href={`https://github.com/${report.user.login}?tab=achievements`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-700 bg-[#0d1117] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-emerald-500 hover:text-white sm:self-center"
              >
                View Official Achievements
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <GitPullRequest className="h-3.5 w-3.5 text-emerald-400" />
                  Merged PRs
                </div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {report.mergedPrCount.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Star className="h-3.5 w-3.5 text-yellow-400" />
                  Total Stars
                </div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {report.totalStars.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <GitFork className="h-3.5 w-3.5 text-sky-400" />
                  Public Repos
                </div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {report.user.public_repos.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Users className="h-3.5 w-3.5 text-purple-400" />
                  Followers
                </div>
                <div className="mt-1 text-2xl font-bold text-white">
                  {report.user.followers.toLocaleString()}
                </div>
              </div>
            </div>
          </section>

          {/* Achievements Grid */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Earnable Achievements ({report.achievements.length})
              </h2>
              <span className="text-xs text-slate-400">
                Updated {new Date(report.fetchedAt).toLocaleTimeString()}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {report.achievements.map((item) => (
                <AchievementCard key={item.id} achievement={item} />
              ))}
            </div>
          </section>

          {/* Top Repos & Languages */}
          <section className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-[#161b22] p-6 lg:col-span-2">
              <h2 className="text-lg font-semibold text-white">
                Top Owned Repositories
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {report.topRepos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-slate-800 bg-[#0d1117] p-4 transition-colors hover:border-slate-600"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-emerald-400">
                        {repo.name}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-300">
                        <Star className="h-3.5 w-3.5 text-yellow-400" />
                        {repo.stargazers_count}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                      {repo.description || "No description provided."}
                    </p>
                    {repo.language && (
                      <div className="mt-3 text-[11px] text-slate-500">
                        {repo.language}
                      </div>
                    )}
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#161b22] p-6">
              <h2 className="text-lg font-semibold text-white">
                Top Languages
              </h2>
              <div className="mt-4 space-y-3">
                {report.topLanguages.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No language metadata found.
                  </p>
                ) : (
                  report.topLanguages.map((lang) => (
                    <div key={lang.language}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-slate-200">
                          {lang.language}
                        </span>
                        <span className="text-slate-400">
                          {lang.count} repos ({lang.sharePercent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#0d1117]">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${lang.sharePercent}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* README Markdown Export */}
          <section className="rounded-2xl border border-slate-800 bg-[#161b22] p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Profile README Markdown Export
                </h2>
                <p className="text-xs text-slate-400">
                  Copy this summary directly into your GitHub profile README.md.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-700 bg-[#0d1117] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500 hover:text-white sm:self-center"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Markdown
                  </>
                )}
              </button>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1117] p-4 text-xs leading-relaxed text-slate-300">
              {generateAchievementsMarkdown(report)}
            </pre>
          </section>

          <AchievementPlaybook />
        </div>
      )}
    </div>
  );
}
