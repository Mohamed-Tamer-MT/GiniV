# AI Media Platform

This repository now contains a migration-safe foundation for evolving the original FastAPI + Streamlit MVP into a production-grade media platform.

## What Changed

- Added modular FastAPI structure with `/v1` APIs and compatibility legacy routes.
- Replaced hardcoded configuration with Pydantic settings.
- Introduced richer domain schema: posts, media assets, comments, likes, bookmarks, follows, reports, notifications, and media intelligence.
- Added local or ImageKit-backed media storage abstraction.
- Added Redis-ready Arq worker skeleton for asynchronous media enrichment.
- Added Alembic migration scaffolding and initial schema.
- Added Docker, Compose, CI, and a basic pytest suite.

## Local Development

1. Copy `.env.example` to `.env`.
2. Start infrastructure: `docker compose up postgres redis -d`
3. Run migrations: `alembic upgrade head`
4. Start the API: `python main.py`
5. Start Streamlit: `streamlit run frontend.py`

## Worker

Run the enrichment worker with:

```bash
arq app.workers.tasks.WorkerSettings
```

## Notes

- `MEDIA_BACKEND=local` stores files under `data/media`.
- `MEDIA_BACKEND=imagekit` uses ImageKit for upload and delivery.
- The worker currently boots a deterministic enrichment placeholder so the platform has a stable seam for future OCR, captioning, embeddings, and moderation integrations.
