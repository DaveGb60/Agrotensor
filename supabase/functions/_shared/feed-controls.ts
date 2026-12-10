export interface FeedSettingsInput {
  paused: boolean;
  topic_prompt: string;
  articles_per_run: number;
  weekly_limit: number;
}

export const DEFAULT_FEED_SETTINGS: FeedSettingsInput = {
  paused: false,
  topic_prompt: '',
  articles_per_run: 2,
  weekly_limit: 6,
};

export function parseFeedSettingsInput(value: unknown): FeedSettingsInput | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (
    typeof input.paused !== 'boolean' ||
    typeof input.topic_prompt !== 'string' ||
    input.topic_prompt.length > 1000 ||
    !Number.isInteger(input.articles_per_run) ||
    Number(input.articles_per_run) < 1 ||
    Number(input.articles_per_run) > 10 ||
    !Number.isInteger(input.weekly_limit) ||
    Number(input.weekly_limit) < 1 ||
    Number(input.weekly_limit) > 42
  ) return null;

  return {
    paused: input.paused,
    topic_prompt: input.topic_prompt.trim(),
    articles_per_run: Number(input.articles_per_run),
    weekly_limit: Number(input.weekly_limit),
  };
}

export function getAllowedArticleCount(articlesPerRun: number, weeklyLimit: number, publishedThisWeek: number): number {
  return Math.max(0, Math.min(articlesPerRun, weeklyLimit - publishedThisWeek));
}

export function getUtcWeekStart(now: Date): string {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const daysSinceMonday = (start.getUTCDay() + 6) % 7;
  start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  return start.toISOString();
}