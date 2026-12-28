export type AchievementTier = "locked" | "bronze" | "silver" | "gold";

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  fork: boolean;
  updated_at: string;
  topics?: string[];
}

export interface AchievementProgress {
  id:
    | "pull-shark"
    | "starstruck"
    | "yolo"
    | "quickdraw"
    | "pair-extraordinaire"
    | "galaxy-brain"
    | "public-sponsor";
  name: string;
  tagline: string;
  howToEarn: string;
  tier: AchievementTier;
  currentValue: number | null;
  nextThreshold: number | null;
  progressPercent: number;
  trackableViaPublicApi: boolean;
  thresholds: {
    bronze: number;
    silver?: number;
    gold?: number;
  };
}

export interface LanguageStat {
  language: string;
  count: number;
  sharePercent: number;
}

export interface ProfileAchievementReport {
  user: GitHubUser;
  totalStars: number;
  totalForks: number;
  maxRepoStars: number;
  mergedPrCount: number;
  topRepos: GitHubRepo[];
  topLanguages: LanguageStat[];
  achievements: AchievementProgress[];
  fetchedAt: string;
}
