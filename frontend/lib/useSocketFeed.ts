'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { FeedItem } from './types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export function useSocketFeed(onNewFeed: (feed: FeedItem) => void) {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const socketRef = useRef<Socket | null>(null);
  const seenEventIds = useRef<Set<string>>(new Set());
  const onNewFeedRef = useRef(onNewFeed);

  onNewFeedRef.current = onNewFeed;

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socketRef.current = socket;

    socket.on('connect', () => setStatus('connected'));
    socket.on('disconnect', () => setStatus('disconnected'));
    socket.on('connect_error', () => setStatus('error'));

    socket.io.on('reconnect_attempt', () => setStatus('connecting'));
    socket.io.on('reconnect', () => setStatus('connected'));

    socket.on('feed:new', (feed: FeedItem) => {
      if (!feed?.eventId || seenEventIds.current.has(feed.eventId)) {
        return;
      }
      seenEventIds.current.add(feed.eventId);
      onNewFeedRef.current(feed);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const registerExisting = useCallback((feeds: FeedItem[]) => {
    feeds.forEach((f) => seenEventIds.current.add(f.eventId));
  }, []);

  return { status, registerExisting };
}
