import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Feed } from '../models/Feed.js';
import {
  getCachedFeed,
  setCachedFeed,
  invalidateFeedCache,
} from '../redis.js';

export function createFeedRouter(io) {
  const router = Router();

  router.get('/feed', async (req, res) => {
    try {
      const cached = await getCachedFeed();
      if (cached) {
        return res.json({ source: 'cache', feeds: cached });
      }

      const feeds = await Feed.find().sort({ createdAt: -1 }).limit(100).lean();
      const serialized = feeds.map((f) => ({
        id: f._id.toString(),
        eventId: f.eventId,
        coachName: f.coachName,
        message: f.message,
        category: f.category,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      }));

      await setCachedFeed(serialized);
      res.json({ source: 'database', feeds: serialized });
    } catch (err) {
      console.error('GET /feed error:', err);
      res.status(500).json({ error: 'Failed to fetch feed' });
    }
  });

  router.post('/feed', async (req, res) => {
    try {
      const { coachName, message, category } = req.body;

      if (!coachName?.trim() || !message?.trim()) {
        return res.status(400).json({
          error: 'coachName and message are required',
        });
      }

      const eventId = uuidv4();
      const feed = await Feed.create({
        eventId,
        coachName: coachName.trim(),
        message: message.trim(),
        category: category || 'general',
      });

      await invalidateFeedCache();

      const payload = {
        id: feed._id.toString(),
        eventId: feed.eventId,
        coachName: feed.coachName,
        message: feed.message,
        category: feed.category,
        createdAt: feed.createdAt,
        updatedAt: feed.updatedAt,
      };

      io.emit('feed:new', payload);

      res.status(201).json({ feed: payload });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ error: 'Duplicate event' });
      }
      console.error('POST /feed error:', err);
      res.status(500).json({ error: 'Failed to create feed item' });
    }
  });

  return router;
}
