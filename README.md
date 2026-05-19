# SyncUp — Realtime Coaching Feed

SyncUp is a small full-stack realtime feed application built using Node.js, Express, MongoDB, Redis, Socket.IO, and Next.js.  
The app allows admins to post coaching updates and instantly pushes them to all connected users without refreshing the page.

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Redis
- Socket.IO

### Frontend
- Next.js
- Socket.IO Client

---

## How It Works

- Feed data is stored in MongoDB.
- Redis is used to cache feed responses for faster reads.
- When a new feed is added:
  - data is saved in MongoDB
  - Redis cache is cleared
  - a realtime socket event is emitted
- Connected clients receive the update instantly without page refresh.

---

## Features

- Create and fetch feed posts
- Redis caching for GET requests
- Realtime updates using Socket.IO
- Automatic socket reconnection handling
- Duplicate socket event prevention
- Loading and error states
- Simple responsive UI

---

## Pages

### Home Page
Displays all feed updates in realtime.

### Admin Page
Allows adding new feed posts.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/feed` | Fetch all feed posts |
| POST | `/api/feed` | Add a new feed post |
| GET | `/health` | Health check |

---

## Project Structure

```bash
syncup/
├── backend/
├── frontend/
├── README.md