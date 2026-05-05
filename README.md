# giniV

**AI-native photo and video platform built for creator publishing, social growth, and future media intelligence.**

giniV started as a simple FastAPI + Streamlit MVP. It now ships as a full-stack platform with a modular FastAPI backend, PostgreSQL-ready schema, Redis-backed worker pipeline, and a premium Next.js frontend designed to feel like a serious product from day one.

The result is no longer a tutorial app. It is a strong foundation for an AI-first social media system.

## Why This Project Stands Out

- **Modern full-stack architecture**: FastAPI backend + Next.js 16 frontend.
- **Social platform primitives**: posts, comments, likes, bookmarks, follows, notifications, moderation, analytics.
- **AI-ready media model**: generated captions, alt text, OCR, transcripts, tags, safety score, enrichment provider.
- **Scalable evolution path**: modular monolith, async worker seam, Docker, Alembic, CI, typed frontend integration.
- **Migration-safe design**: legacy MVP routes still exist while the new `/v1` API surface grows.

## Product Snapshot

giniV is a media-first platform where users can publish image and video posts, explore a creator feed, interact socially, and grow into a future system with semantic discovery, moderation intelligence, and recommendation workflows.

Today, the application already includes:

- secure authentication with JWT and protected app routes
- image and video uploads with local or ImageKit-backed storage
- cursor-ready home feed and direct post retrieval
- likes, bookmarks, comments, follows, and post reports
- creator analytics and notifications
- moderation and admin endpoints
- a background worker for AI media enrichment
- a premium, responsive Next.js frontend with typed API integration

## What Changed From the Original MVP

### Backend upgrades

- Replaced the single-file prototype structure with a **modular FastAPI application** under `app/api`, `app/services`, `app/domains`, and `app/workers`.
- Replaced hardcoded secrets and paths with **Pydantic settings** in `app/config.py`.
- Expanded the data model from basic `User` and `Post` into a richer platform schema with:
  - `MediaAsset`
  - `PostMedia`
  - `Comment`
  - `PostLike`
  - `Bookmark`
  - `Follow`
  - `PostReport`
  - `Notification`
  - `MediaIntelligence`
- Added **PostgreSQL-ready database support**, Alembic migrations, and a readiness check.
- Added **Redis + Arq worker plumbing** for asynchronous media enrichment.
- Added **role-aware access control** for moderator and admin endpoints.
- Added **social and operational APIs** for analytics, moderation, notifications, search, and recommendation seams.
- Kept **legacy compatibility routes** such as `/feed`, `/upload`, and `/posts/{id}` to reduce migration friction.

### Frontend upgrades

- Replaced the Streamlit-style user experience with a **Next.js 16.2 + React 19** application in [`frontend/`](./frontend).
- Built a **premium UI layer** with Tailwind CSS 4, shadcn/ui patterns, Lucide icons, and refined marketing/app shells.
- Added **server-first routing** with the App Router and protected authenticated layouts.
- Added **typed API integration** with Zod-validated contracts and backend request wrappers.
- Added **session handling via secure cookies** on the Next.js layer while continuing to use backend JWT auth.
- Added polished product surfaces:
  - landing page
  - sign in / sign up flows
  - feed
  - upload composer
  - profile shell
  - notifications shell
  - saved shell
  - settings shell
- Added better UX primitives:
  - loading states
  - upload progress
  - error states
  - empty states
  - toast feedback
  - mobile and desktop navigation

## Architecture

### Backend

- **Framework**: FastAPI
- **ORM**: SQLAlchemy 2.x
- **Auth**: `fastapi-users`
- **Database**: PostgreSQL-ready, SQLite fallback for local/simple runs
- **Migrations**: Alembic
- **Queue / worker**: Redis + Arq
- **Storage**: local media filesystem or ImageKit
- **Tests**: pytest + pytest-asyncio

### Frontend

- **Framework**: Next.js 16.2
- **Runtime**: React 19
- **Styling**: Tailwind CSS 4
- **UI primitives**: shadcn/ui-style components
- **Forms**: React Hook Form + Zod
- **Data layer**: TanStack Query + typed request helpers
- **Theming**: `next-themes`

## Repository Structure

```text
.
├── app/
│   ├── api/routes/            # v1 route modules: posts, feed, social, analytics, moderation, admin
│   ├── domains/               # typed schemas by domain
│   ├── services/              # business logic for posts, social actions, queueing
│   ├── workers/               # Arq worker tasks for media intelligence
│   ├── app.py                 # FastAPI app factory + router wiring
│   ├── config.py              # environment-driven settings
│   ├── models.py              # SQLAlchemy models
│   └── storage.py             # local/ImageKit media storage abstraction
├── alembic/                   # database migrations
├── docs/
│   └── platform-transformation-blueprint.md
├── frontend/
│   ├── app/                   # Next.js App Router pages and route handlers
│   ├── components/            # shared UI, layout, and primitive components
│   ├── features/              # feed, auth, upload, placeholders
│   └── lib/                   # env, auth, API, validation, navigation helpers
├── tests/                     # backend integration coverage
├── docker-compose.yml
├── Dockerfile
└── main.py
```

## Core Backend Capabilities

### API surface

Primary v1 route groups:

- `/v1/health`
- `/v1/feed/home`
- `/v1/posts`
- `/v1/posts/search/query`
- `/v1/posts/recommendations/for-you`
- `/v1/notifications`
- `/v1/analytics/creator/overview`
- `/v1/moderation/reports`
- `/v1/admin/overview`

Social actions:

- `POST /v1/posts/{post_id}/likes`
- `DELETE /v1/posts/{post_id}/likes`
- `POST /v1/posts/{post_id}/bookmarks`
- `DELETE /v1/posts/{post_id}/bookmarks`
- `GET /v1/posts/{post_id}/comments`
- `POST /v1/posts/{post_id}/comments`
- `POST /v1/users/{user_id}/follow`
- `DELETE /v1/users/{user_id}/follow`
- `POST /v1/posts/{post_id}/report`

Legacy compatibility routes still exist for the original MVP integration:

- `POST /upload`
- `GET /feed`
- `DELETE /posts/{post_id}`

### Media intelligence layer

Every uploaded media asset has a future-ready seam for enrichment:

- generated caption
- alt text
- OCR text
- transcript text
- tags
- safety score
- provider name

The current worker implementation uses a deterministic bootstrap enrichment flow so the platform can evolve cleanly toward real AI integrations without forcing a redesign later.

## Frontend Experience

The new frontend is not a thin wrapper around the API. It behaves like a real product surface.

Highlights:

- **Marketing entrypoint** with premium editorial presentation
- **Protected app shell** with desktop sidebar, topbar, and mobile bottom navigation
- **Auth flow** using Next.js route handlers and secure session cookies
- **Feed UI** with polished cards, loading skeletons, owner actions, and empty/error states
- **Upload composer** with drag-and-drop, media preview, validation, and progress feedback
- **Future product placeholders** for saved posts, notifications, profile, and settings

## Local Development

### 1. Backend environment

Create `.env` from the example file:

```bash
cp .env.example .env
```

Example backend configuration is already provided in `.env.example`, including:

- `APP_ENV`
- `API_V1_PREFIX`
- `DATABASE_URL`
- `REDIS_URL`
- `JWT_SECRET`
- `MEDIA_BACKEND`
- `ENABLE_AI_ENRICHMENT`

### 2. Frontend environment

Create `frontend/.env.local`:

```bash
API_BASE_URL=http://localhost:8000
APP_URL=http://localhost:3000
SESSION_COOKIE_NAME=giniv_session
SESSION_COOKIE_MAX_AGE_SECONDS=3600
NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB=50
NEXT_PUBLIC_SITE_NAME=giniV
```

### 3. Start infrastructure

```bash
docker compose up postgres redis -d
```

### 4. Install backend dependencies

If you use `uv`:

```bash
uv sync --dev
```

Or with a virtualenv:

```bash
python -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -e .
pip install pytest pytest-asyncio
```

### 5. Run database migrations

```bash
alembic upgrade head
```

### 6. Start the backend API

```bash
python main.py
```

The API runs on `http://localhost:8000`.

### 7. Start the worker

```bash
arq app.workers.tasks.WorkerSettings
```

### 8. Start the Next.js frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000`.

## Docker

This repository includes:

- `Dockerfile` for the API container
- `docker-compose.yml` for:
  - `api`
  - `worker`
  - `postgres`
  - `redis`

To run the backend stack with containers:

```bash
docker compose up --build
```

## Quality Checks

Verified in the current workspace:

- Backend tests: `2 passed`
- Frontend typecheck: completed successfully with `npm run typecheck`

Useful commands:

```bash
.venv/bin/python -m pytest
cd frontend && npm run typecheck
```

## Storage Modes

giniV supports two media strategies:

- `MEDIA_BACKEND=local`
  - stores uploaded files under `data/media`
  - serves them from the FastAPI static media mount
- `MEDIA_BACKEND=imagekit`
  - uses ImageKit for upload and delivery

This abstraction makes it easy to start locally and switch to CDN-backed delivery later.

## AI-Native Roadmap

The system already contains the right seams for a much larger future:

- semantic media search
- recommendation ranking
- richer moderation workflows
- creator analytics expansion
- automated captioning and accessibility
- OCR and transcript-driven discovery
- safety and trust scoring

The transformation blueprint for that evolution is available in [docs/platform-transformation-blueprint.md](docs/platform-transformation-blueprint.md).

## Why giniV Is a Strong Foundation

Most prototype social apps prove only that a post can be created. giniV already proves something more important: the architecture can grow.

It has:

- a product-grade frontend instead of a demo shell
- a modular backend instead of a single file
- domain models that match real platform behavior
- background processing seams for AI enrichment
- migration tooling, tests, containers, and CI

That combination makes this repository credible not just as an MVP, but as the start of a real media platform.

## Contact

- Email: `mohamed.tamer.nassr@gmail.com`
- LinkedIn: https://www.linkedin.com/in/mohamed-tamer-nassr
