import type { FeedItem, FeedResponse } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function fetchFeed(): Promise<FeedResponse> {
  const res = await fetch(`${API_URL}/api/feed`, { cache: 'no-store' });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Failed to load feed (${res.status})`);
  }
  return res.json();
}

export async function createFeed(data: {
  coachName: string;
  message: string;
  category: string;
}): Promise<FeedItem> {
  const res = await fetch(`${API_URL}/api/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Failed to create feed (${res.status})`);
  }
  return body.feed;
}
