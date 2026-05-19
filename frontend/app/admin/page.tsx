'use client';

import { FormEvent, useState } from 'react';
import { createFeed } from '@/lib/api';
import type { FeedCategory } from '@/lib/types';

const CATEGORIES: FeedCategory[] = [
  'general',
  'motivation',
  'technique',
  'mindset',
];

export default function AdminPage() {
  const [coachName, setCoachName] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<FeedCategory>('general');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await createFeed({ coachName, message, category });
      setCoachName('');
      setMessage('');
      setCategory('general');
      setSuccess('Coaching tip published. Open the Feed page to see it live.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Add coaching tip</h2>
      <p style={{ color: 'var(--muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        New posts appear instantly on the feed for all connected clients.
      </p>

      {error && <div className="alert error">{error}</div>}
      {success && (
        <div className="alert success" style={{ marginBottom: '1rem' }}>
          {success}
        </div>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Coach name
          <input
            type="text"
            value={coachName}
            onChange={(e) => setCoachName(e.target.value)}
            placeholder="e.g. Alex Rivera"
            required
            disabled={loading}
          />
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FeedCategory)}
            disabled={loading}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          Message
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Your coaching insight…"
            required
            disabled={loading}
          />
        </label>

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Publishing…' : 'Publish tip'}
        </button>
      </form>
    </>
  );
}
