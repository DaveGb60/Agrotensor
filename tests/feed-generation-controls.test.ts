import { describe, expect, test } from 'bun:test';
import {
  DEFAULT_FEED_SETTINGS,
  getAllowedArticleCount,
  getUtcWeekStart,
  parseFeedSettingsInput,
} from '../supabase/functions/_shared/feed-controls';

describe('Feed generation controls', () => {
  test('preserves the approved default of two articles per run and six per week', () => {
    expect(DEFAULT_FEED_SETTINGS.articles_per_run).toBe(2);
    expect(DEFAULT_FEED_SETTINGS.weekly_limit).toBe(6);
  });

  test('never exceeds the per-run or remaining weekly article allowance', () => {
    expect(getAllowedArticleCount(2, 6, 5)).toBe(1);
    expect(getAllowedArticleCount(2, 6, 6)).toBe(0);
    expect(getAllowedArticleCount(4, 6, 1)).toBe(4);
  });

  test('starts the publishing week on Monday at 00:00 UTC', () => {
    expect(getUtcWeekStart(new Date('2026-12-10T04:33:00.000Z'))).toBe('2026-12-07T00:00:00.000Z');
  });

  test('rejects invalid admin article limits', () => {
    expect(parseFeedSettingsInput({
      paused: false,
      topic_prompt: '',
      articles_per_run: 11,
      weekly_limit: 6,
    })).toBeNull();
  });
});