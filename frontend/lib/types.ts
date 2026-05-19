export type FeedCategory = 'motivation' | 'technique' | 'mindset' | 'general';

export interface FeedItem {
  id: string;
  eventId: string;
  coachName: string;
  message: string;
  category: FeedCategory;
  createdAt: string;
  updatedAt: string;
}

export interface FeedResponse {
  source: 'cache' | 'database';
  feeds: FeedItem[];
}
