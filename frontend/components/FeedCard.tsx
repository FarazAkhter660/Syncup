import type { FeedItem } from '@/lib/types';

export function FeedCard({ feed }: { feed: FeedItem }) {
  const time = new Date(feed.createdAt).toLocaleString();

  return (
    <article className="feed-card">
      <div className="meta">
        <span className="coach">{feed.coachName}</span>
        <span className="category">{feed.category}</span>
      </div>
      <p className="message">{feed.message}</p>
      <time className="time" dateTime={feed.createdAt}>
        {time}
      </time>
    </article>
  );
}
