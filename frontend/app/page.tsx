'use client';

import { useCallback, useEffect, useState } from 'react';
import { FeedCard } from '@/components/FeedCard';
import { fetchFeed } from '@/lib/api';
import type { FeedItem } from '@/lib/types';
import { useSocketFeed } from '@/lib/useSocketFeed';

function sortFeeds(feeds: FeedItem[]) {
  return [...feeds].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function mergeFeed(list: FeedItem[], incoming: FeedItem) {
  if (list.some((f) => f.eventId === incoming.eventId)) return list;
  return sortFeeds([incoming, ...list]);
}

export default function HomePage() {
  const [feeds, setFeeds] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'cache' | 'database' | null>(null);

  const handleNewFeed = useCallback((feed: FeedItem) => {
    setFeeds((prev) => mergeFeed(prev, feed));
  }, []);

  const { status, registerExisting } = useSocketFeed(handleNewFeed);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchFeed();
        if (cancelled) return;
        const sorted = sortFeeds(data.feeds);
        setFeeds(sorted);
        setSource(data.source);
        registerExisting(sorted);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Something went wrong');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [registerExisting]);

  const statusLabel =
    status === 'connected'
      ? 'Live'
      : status === 'connecting'
        ? 'Connecting…'
        : 'Offline';

  const badgeClass =
    status === 'connected' ? 'badge live' : 'badge offline';

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <span className={badgeClass}>{statusLabel}</span>
        {source && !loading && (
          <span className="source-hint" style={{ margin: 0 }}>
            Loaded from {source === 'cache' ? 'Redis cache' : 'database'}
          </span>
        )}
      </div>

      {loading && (
        <div className="state-box">Loading coaching feed…</div>
      )}

      {error && !loading && (
        <div className="state-box error">
          <p>{error}</p>
          <button
            type="button"
            className="btn"
            style={{ marginTop: '1rem' }}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && feeds.length === 0 && (
        <div className="state-box">
          <p>No coaching tips yet. Add one from the Admin page.</p>
        </div>
      )}

      {!loading && !error && feeds.length > 0 && (
        <div className="feed-list">
          {feeds.map((feed) => (
            <FeedCard key={feed.eventId} feed={feed} />
          ))}
        </div>
      )}
    </>
  );
}
