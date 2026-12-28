"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Terminal } from "lucide-react";

interface PlaybookItem {
  id: string;
  badge: string;
  requirement: string;
  snippet?: string;
  actionLabel?: string;
  actionHref?: string;
}

const PLAYBOOK: PlaybookItem[] = [
  {
    id: "pair-extraordinaire",
    badge: "Pair Extraordinaire",
    requirement:
      "Merge a PR containing a commit co-authored with another real GitHub user.",
    snippet:
      'git commit -m "feat: collaborate on feature\n\nCo-authored-by: Teammate Name <teammate@users.noreply.github.com>"',
  },
  {
    id: "galaxy-brain",
    badge: "Galaxy Brain",
    requirement:
      "Have 2+ of your answers in GitHub Discussions marked as accepted by another user.",
    actionLabel: "Explore GitHub Discussions",
    actionHref: "https://github.com/sandrosyahmed/github-achievements-hub/discussions",
  },
  {
    id: "starstruck",
    badge: "Starstruck",
    requirement:
      "Reach 16+ stars on a single public repository by sharing a useful open-source project.",
    actionLabel: "Share This Repository",
    actionHref: "https://github.com/sandrosyahmed/github-achievements-hub",
  },
  {
    id: "public-sponsor",
    badge: "Public Sponsor",
    requirement:
      "Publicly sponsor any open-source developer or project via GitHub Sponsors.",
    actionLabel: "Browse GitHub Sponsors",
    actionHref: "https://github.com/sponsors/explore",
  },
];

export function AchievementPlaybook() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copySnippet = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#161b22] p-6">
      <div className="flex items-center gap-2">
        <Terminal className="h-5 w-5 text-emerald-400" />
        <h2 className="text-lg font-semibold text-white">
          Community Achievement Playbook
        </h2>
      </div>
      <p className="mt-1 text-xs text-slate-400">
        These badges require genuine collaboration with other GitHub users. Use
        these templates and links to unlock them legitimately.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {PLAYBOOK.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1117] p-4"
          >
            <div>
              <h3 className="font-semibold text-white">{item.badge}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {item.requirement}
              </p>
            </div>

            {item.snippet && (
              <div className="mt-3">
                <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#161b22] p-2.5 text-[11px] text-emerald-300">
                  {item.snippet}
                </pre>
                <button
                  type="button"
                  onClick={() => copySnippet(item.id, item.snippet!)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#161b22] px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500 hover:text-white"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied command
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy git command
                    </>
                  )}
                </button>
              </div>
            )}

            {item.actionHref && item.actionLabel && (
              <a
                href={item.actionHref}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md border border-slate-700 bg-[#161b22] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500 hover:text-white"
              >
                {item.actionLabel}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
