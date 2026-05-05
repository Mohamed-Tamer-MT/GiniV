# Platform Transformation Blueprint

This document finishes the architectural part of the transformation prompt against the current repository state as of May 5, 2026.

## Section 1: Executive assessment of the current project

### What the repository is now

The original MVP was partially upgraded already:

- `app/app.py` now bootstraps a modular FastAPI app with versioned routes and legacy compatibility.
- `app/models.py` and `alembic/versions/0001_initial_platform.py` added a broader social schema.
- `app/workers/tasks.py` introduced an `arq` worker seam for enrichment.
- `.env.example`, `docker-compose.yml`, and `.github/workflows/ci.yml` added a basic operational baseline.

That work improved the codebase, but it did not complete the transformation request. The platform is still a bootstrap refactor, not yet an enterprise-grade AI-native media system.

### Current bottlenecks and risks

1. `frontend.py` is still the primary user UI. It is Streamlit, synchronous, coupled to legacy endpoints, and not suitable as the long-term consumer product surface.
2. `app/services/posts.py` still performs the upload transaction inline in the request path. Large uploads, retries, and idempotency are not handled as first-class platform concerns.
3. Search and recommendations are placeholders. Search is SQL `LIKE`; recommendations are recency-based public posts.
4. `app/workers/tasks.py` uses a deterministic placeholder enrichment. There is no real OCR, ASR, captioning, embeddings, or safety workflow yet.
5. `app/models.py` has only a single `media_intelligence` row per asset. Production AI pipelines need versioned runs, artifacts, confidences, embeddings, and moderation decisions.
6. `app/config.py` still defaults to SQLite for local execution, while Compose points to PostgreSQL. That mismatch is acceptable for bootstrap development, but it hides production behavior differences.
7. Moderation, notifications, and analytics exist only as thin features. There is no durable rules engine, queue partitioning, or audit-grade event model.
8. There is no real observability stack yet. Logging is minimal, metrics are absent, traces are absent, and alerting is absent.
9. The data model is better than the original MVP but still not ready for feed fanout, semantic indexing, privacy controls, or compliance workflows.
10. The repository has no professional web frontend yet, so product velocity, accessibility, responsive UX, and SEO are capped.

### Completion assessment of the previous agent

The previous agent finished:

- config externalization
- modular route/service layout
- initial Alembic migration
- Redis worker seam
- basic tests and CI
- basic social entities

The previous agent did not finish:

- the implementation-ready transformation blueprint
- the AI Media Intelligence design in depth
- the production target architecture and service map
- the PostgreSQL-first normalized schema for future scale
- the phased roadmap with acceptance criteria
- the frontend decision and migration plan

## Section 2: Target product vision

Build a production-grade media platform that can start as a modular monolith and grow into a multi-product system without a rewrite.

The platform should optimize for:

- creator publishing speed
- safe and explainable media ingestion
- accessibility through automatic captions and alt text
- discovery through semantic search and structured understanding
- moderation with human-in-the-loop escalation
- ranking readiness without prematurely building a full ML platform

### Flagship differentiator: AI Media Intelligence Layer

Every upload becomes a structured media knowledge object, not just a file URL.

For every image or video, the platform should produce:

- caption candidates
- high-quality alt text
- OCR text spans
- speech transcript and diarization metadata when applicable
- visual tags and scene labels
- safety and policy scores
- embedding vectors for semantic search and related-content retrieval
- creator-facing insight features
- ranking features for feed personalization

This creates long-term strategic value because the platform accumulates proprietary structured understanding of media and audience response, not just raw content.

## Section 3: Target architecture

### Architectural stance

Start with a modular monolith, not microservices.

Reasons:

- the current repo is small and should keep one deployable backend for now
- cross-domain transactions are still common
- moderation, social graph, and feed logic will evolve rapidly
- one codebase keeps migration risk low while creating clean extraction seams later

### Target runtime stack

- Backend: FastAPI
- Web frontend: Next.js with TypeScript and App Router
- Internal admin/moderation tool: keep Streamlit only temporarily, then retire or reduce to lightweight internal utilities
- Primary DB: PostgreSQL 16+
- Search/vector: PostgreSQL full text plus `pgvector`
- Cache and short-lived state: Redis
- Async jobs: `arq`
- Object storage: S3-compatible bucket as source of truth
- CDN and transforms: keep ImageKit or another CDN layer in front of origin storage
- Observability: OpenTelemetry, Prometheus-compatible metrics, centralized logs
- Deployment: Dockerized services behind Nginx or Traefik as reverse proxy

### Frontend decision

Keep Streamlit only as an internal bootstrap tool for moderator and admin workflows.

Replace the user-facing frontend with Next.js because:

- it supports a professional web product surface
- it gives better routing, accessibility, caching, and responsive UX than Streamlit
- it can host authenticated app pages and public profile/media pages
- it supports a clean BFF-style edge where needed while still consuming the FastAPI API

### Why `arq`

Keep `arq` instead of switching to Celery now.

Reasons:

- the current backend is already fully async
- `arq` uses Redis and asyncio directly, so it matches FastAPI operationally
- job definitions remain lightweight and Python-native
- the current platform does not yet justify Celery’s heavier operational model

Revisit only if workload complexity requires multi-language workers, advanced canvas orchestration, or very large queue federation.

### Storage strategy

Evolve the current `app/storage.py` abstraction into a two-layer model:

1. object storage is the system of record
2. CDN and transformation layer is the delivery plane

Recommended path from the current code:

- Phase 1 and 2: keep local storage for tests, keep ImageKit option for continuity
- Phase 3 onward: store originals and canonical derivatives in S3-compatible storage
- optionally keep ImageKit for URL signing, caching, responsive transforms, and public delivery

### Service map

```text
Web App (Next.js) ----\
Internal Admin --------> Reverse Proxy / API Gateway ---> FastAPI Modular Monolith
Mobile Clients -------/                                     |
                                                            |
                                                            +--> PostgreSQL
                                                            +--> Redis
                                                            +--> S3 / Object Storage
                                                            +--> CDN / ImageKit
                                                            +--> Arq Workers
                                                            +--> AI Providers / OCR / ASR / Embeddings
                                                            +--> Observability Stack
```

### Upload to availability event flow

```text
1. Client requests upload session
2. API creates media_asset row with status=uploaded_pending_scan
3. Client uploads binary to object storage using signed URL
4. Storage callback or client finalize call confirms upload
5. API creates media_processing_job and enqueues `media.ingest`
6. Worker validates file, extracts technical metadata, creates derivatives
7. Worker enqueues `media.ai_enrich`
8. AI worker writes captions, OCR, transcript, tags, moderation scores, embeddings
9. Worker enqueues `search.index` and `feed.publish`
10. Post becomes visible in chronological feed
11. Search and related-content indexes become queryable
12. Notifications and analytics events are emitted
```

### Feed strategy

Phase 1:

- chronological home feed
- cursor pagination by `published_at, id`
- visibility filters
- follow graph filtering

Phase 2:

- maintain the same feed contract
- add feature computation tables and event logs
- add ranking service logic behind a feature flag

Phase 3:

- introduce candidate generation + ranking
- keep chronological fallback for reliability and explainability

## Section 4: Domain modules and responsibilities

Recommended backend bounded contexts:

### `identity`

- authentication
- registration
- email verification
- session and token issuance
- roles and permissions
- privacy settings

### `profiles`

- display profile
- handles
- creator metadata
- bio, avatar, public links

### `media`

- upload sessions
- media assets
- variants and derivatives
- storage provider abstraction
- file validation and metadata extraction

### `posts`

- post creation and deletion
- media attachment ordering
- captions
- visibility
- publication lifecycle

### `engagement`

- comments
- likes
- bookmarks
- shares later if added

### `social_graph`

- follows
- block and mute later
- follow recommendations inputs

### `feed`

- home feed
- profile feed
- ranking-ready candidate retrieval
- fanout seams for future extraction

### `search`

- keyword search
- semantic search
- tag search
- creator search

### `intelligence`

- OCR
- ASR
- caption generation
- tag extraction
- embeddings
- moderation scoring
- insight feature generation

### `moderation`

- report intake
- policy decisions
- reviewer queues
- enforcement actions
- audit evidence

### `notifications`

- in-app notifications
- push and email later
- preferences and delivery history

### `analytics`

- creator dashboards
- content performance aggregates
- event collection
- experiment measurement

### `admin`

- user lookup
- content lookup
- moderation dashboards
- audit exports
- operational feature flags

### `platform`

- config
- database
- observability
- rate limiting
- health checks
- background job plumbing

## Section 5: Database schema

### PostgreSQL extensions

Enable:

- `pgcrypto` for UUID generation if desired
- `pg_trgm` for fuzzy text search
- `vector` from `pgvector`

### Core relational schema

| Table | Purpose | Key relationships |
| --- | --- | --- |
| `users` | auth identity | 1:N with posts, media assets, comments, notifications |
| `user_profiles` | profile and creator metadata | 1:1 with users |
| `user_privacy_settings` | visibility and messaging controls | 1:1 with users |
| `roles` and `user_role_assignments` | future-proof RBAC if roles become multi-valued | N:M with users |
| `posts` | top-level content object | N:1 author |
| `post_media` | post-to-asset mapping | N:M posts to media assets |
| `media_assets` | canonical original media rows | N:1 owner |
| `media_variants` | transcoded derivatives, thumbnails, waveforms | N:1 media asset |
| `media_analysis_runs` | versioned enrichment executions | N:1 media asset |
| `media_captions` | generated or edited captions | N:1 media asset |
| `media_text_artifacts` | OCR and transcript outputs | N:1 media asset |
| `media_tags` | extracted semantic tags | N:1 media asset |
| `media_embeddings` | semantic vectors | N:1 media asset |
| `media_safety_scores` | moderation outputs per policy model | N:1 media asset |
| `comments` | post replies | N:1 post, N:1 author |
| `post_likes` | likes | N:1 post, N:1 user |
| `bookmarks` | bookmarks | N:1 post, N:1 user |
| `follows` | social graph edges | follower to followed |
| `blocks` | abuse prevention and privacy | blocker to blocked |
| `notifications` | in-app notification objects | recipient, actor, related object |
| `notification_deliveries` | channel-specific delivery history | N:1 notification |
| `content_reports` | user reports | reporter, target object |
| `moderation_actions` | enforcement record | target object, actor |
| `audit_logs` | admin and moderation audit trail | actor, action, target |
| `creator_daily_metrics` | creator-facing aggregates | N:1 user |
| `post_daily_metrics` | post-level aggregates | N:1 post |
| `feed_events` | ranking and analytics features | user, post, event type |
| `outbox_events` | reliable async event dispatch | generic |

### Schema notes tied to the current code

- Keep `users`, `posts`, `media_assets`, `comments`, `post_likes`, `bookmarks`, and `follows` from `app/models.py`.
- Replace current one-row `media_intelligence` with normalized AI tables. The current table is useful as a bridge, but it will become a bottleneck for versioning and explainability.
- Keep `notifications` and `post_reports`, but rename `post_reports` to a broader `content_reports` when non-post targets appear.

### Important SQLAlchemy model examples

```python
class MediaAsset(Base, TimestampMixin):
    __tablename__ = "media_assets"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    owner_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[MediaKind]
    source_storage_key: Mapped[str]
    source_bucket: Mapped[str]
    mime_type: Mapped[str]
    size_bytes: Mapped[int]
    sha256: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    duration_ms: Mapped[int | None]
    width: Mapped[int | None]
    height: Mapped[int | None]
    processing_state: Mapped[MediaProcessingState]
    moderation_state: Mapped[ModerationState]
```

```python
class MediaEmbedding(Base, TimestampMixin):
    __tablename__ = "media_embeddings"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    media_asset_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("media_assets.id"), index=True)
    embedding_type: Mapped[str] = mapped_column(String(50))
    model_name: Mapped[str] = mapped_column(String(120))
    embedding: Mapped[Any]  # pgvector column in implementation
    dimensions: Mapped[int]
    source_text: Mapped[str | None]
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)
```

```python
class AuditLog(Base, TimestampMixin):
    __tablename__ = "audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    actor_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"))
    action: Mapped[str] = mapped_column(String(120), index=True)
    target_type: Mapped[str] = mapped_column(String(80), index=True)
    target_id: Mapped[str] = mapped_column(String(120), index=True)
    request_id: Mapped[str | None] = mapped_column(String(64), index=True)
    metadata: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict)
```

## Section 6: AI Media Intelligence Layer design

### Design goals

- produce structured intelligence for every asset
- keep provider lock-in low
- support reruns when models improve
- separate raw artifacts from derived ranking features
- make moderation explainable and reviewable

### Subsystem components

#### 1. Ingestion and validation

- verify MIME type using magic bytes, not only client headers
- virus and malware scanning
- extract technical metadata: dimensions, duration, codecs, frame rate
- generate content hash for dedupe and abuse detection

#### 2. Understanding pipeline

For images:

- caption generation
- alt text generation
- OCR
- object and scene tags
- logo and brand detection later if needed
- safety and policy scoring

For video:

- shot segmentation
- keyframe extraction
- ASR transcript
- speaker segments if needed later
- OCR on keyframes
- visual tag aggregation across frames
- safety scoring across sampled frames

#### 3. Semantic indexing

- generate one or more embeddings per asset
- one embedding from caption plus OCR plus transcript text
- optionally a multimodal embedding from the asset itself
- store vectors in PostgreSQL with `pgvector`

Use cases:

- semantic media search
- related post retrieval
- cold-start recommendations
- moderation similarity lookup

#### 4. Moderation intelligence

Store model outputs separately from decisions.

- `media_safety_scores`: raw model scores by taxonomy
- `moderation_actions`: final platform action
- `media_analysis_runs`: provider, version, latency, status, cost metadata

This prevents “model said X” from being conflated with “platform enforced Y”.

#### 5. Creator insights

Generate derived features for creators:

- topic clusters by content
- accessibility completeness score
- searchability score
- audience resonance signals by tag cluster
- content consistency trends

#### 6. Ranking features

Write features into dedicated tables or feature views:

- post topic embedding
- creator topic embedding
- safety confidence
- media quality score
- text richness score
- engagement priors
- freshness decay inputs

### Queue design

Recommended queues:

- `media.ingest`
- `media.derivatives`
- `media.ai_enrich`
- `moderation.auto_review`
- `search.index`
- `notifications.dispatch`
- `analytics.aggregate`

All jobs should be idempotent. Use a combination of asset ID, run type, and model version as the dedupe key.

### Provider abstraction

Define interfaces, not hardcoded vendor calls:

- `CaptionProvider`
- `OcrProvider`
- `SpeechToTextProvider`
- `EmbeddingProvider`
- `ModerationProvider`

The first production implementation can use one vendor per capability, but the domain contract should remain stable.

## Section 7: API design

### Auth and identity

- `POST /v1/auth/register`
- `POST /v1/auth/jwt/login`
- `POST /v1/auth/refresh`
- `GET /v1/users/me`
- `PATCH /v1/users/me`
- `PATCH /v1/users/me/privacy`
- `GET /v1/admin/users/{user_id}`

### Posts and media

- `POST /v1/media/uploads`
  - create upload session and signed upload target
- `POST /v1/media/uploads/{upload_id}/complete`
  - finalize upload and create asset
- `POST /v1/posts`
  - create post from one or more asset IDs
- `GET /v1/posts/{post_id}`
- `DELETE /v1/posts/{post_id}`
- `GET /v1/users/{handle}/posts`

### Comments, likes, follows, bookmarks

- `GET /v1/posts/{post_id}/comments`
- `POST /v1/posts/{post_id}/comments`
- `POST /v1/posts/{post_id}/likes`
- `DELETE /v1/posts/{post_id}/likes`
- `POST /v1/posts/{post_id}/bookmarks`
- `DELETE /v1/posts/{post_id}/bookmarks`
- `POST /v1/users/{user_id}/follow`
- `DELETE /v1/users/{user_id}/follow`

### Search

- `GET /v1/search?q=...`
- `GET /v1/search/suggestions?q=...`
- `POST /v1/search/semantic`

### Recommendations

- `GET /v1/feed/home?cursor=...`
- `GET /v1/recommendations/for-you`
- `GET /v1/recommendations/related/{post_id}`

### Moderation

- `POST /v1/reports`
- `GET /v1/moderation/reports`
- `POST /v1/moderation/reports/{report_id}/actions`
- `GET /v1/moderation/assets/{asset_id}/signals`

### Notifications

- `GET /v1/notifications`
- `POST /v1/notifications/{id}/read`
- `PATCH /v1/notification-preferences`

### Analytics

- `GET /v1/analytics/creator/overview`
- `GET /v1/analytics/posts/{post_id}`
- `GET /v1/analytics/creator/topics`

### Admin

- `GET /v1/admin/overview`
- `GET /v1/admin/users`
- `GET /v1/admin/posts`
- `GET /v1/admin/audit-logs`
- `POST /v1/admin/feature-flags/{flag}`

### Example contracts

Create upload session:

```json
POST /v1/media/uploads
{
  "filename": "summer-trip.mp4",
  "mime_type": "video/mp4",
  "size_bytes": 18400231
}
```

```json
200 OK
{
  "upload_id": "8b8c5d52-7b2b-4f8b-bf34-4debf55c47d5",
  "media_asset_id": "0e30c8f1-b0c8-4ce2-8aa4-83f1f1f4e1e2",
  "upload_url": "https://storage.example.com/...",
  "headers": {
    "x-amz-acl": "private"
  },
  "expires_at": "2026-05-05T10:30:00Z"
}
```

Create post:

```json
POST /v1/posts
{
  "caption": "Street portraits from Cairo",
  "visibility": "public",
  "media_asset_ids": ["0e30c8f1-b0c8-4ce2-8aa4-83f1f1f4e1e2"]
}
```

### RBAC

Roles:

- `user`: consume content, upload own media, basic reporting
- `creator`: user capabilities plus creator analytics and advanced publishing controls
- `moderator`: review reports, inspect AI safety signals, apply moderation actions
- `admin`: system-wide visibility, role assignment, feature flags, audit access

Keep the single `role` column in the short term for migration safety, then move to role assignment tables when needed.

## Section 8: Security and operations

### Security requirements

- secrets only from environment or secret manager, never in source
- short-lived access tokens and refresh rotation
- optional device/session table when refresh tokens are added
- request rate limiting via Redis
- MIME sniffing plus extension validation
- size limits and transcoding quotas
- malware scanning before publication
- signed media URLs for private or follower-only content
- row-level authorization checks in service layer
- audit logs for admin and moderator actions
- privacy settings for account visibility, comments, and discoverability
- abuse controls: block, mute, report throttling, duplicate-content detection

### Privacy and compliance baseline

- delete and soft-delete policies separated
- retention policy for raw uploads, transcripts, and audit data
- user export workflow for profile and content data
- user erasure workflow with legal hold escape hatch
- AI artifact provenance by provider, model, and timestamp

### Observability

- structured JSON logging with request IDs and user IDs where safe
- latency, throughput, error-rate, and queue-depth metrics
- OpenTelemetry traces across API, DB, Redis, worker, and provider calls
- dashboards for API p95, queue lag, upload failure rate, enrichment SLA, moderation backlog
- alerting on auth failures, queue lag, error spikes, and storage callbacks not completing

### Testing strategy

- unit tests for services, validators, and RBAC
- integration tests for API flows with PostgreSQL and Redis
- contract tests for external provider adapters
- worker tests for idempotency and retry behavior
- load tests for feed, upload finalize, and search
- smoke tests in staging after every deploy

### CI/CD and environments

Environments:

- `local`: Docker Compose, hot reload, local object storage emulator optional
- `staging`: managed Postgres and Redis, production-like buckets, lower quotas
- `production`: managed database, managed Redis, real CDN and object storage, autoscaled API and worker deployments

Pipeline:

- lint and tests
- build container images
- run migrations in deploy job
- deploy API then workers
- run smoke tests
- support rollback by image tag and backward-compatible migrations

### Sample environment structure

```text
APP_ENV=production
APP_NAME=AI Media Platform
BASE_URL=https://api.example.com
API_V1_PREFIX=/v1
CORS_ORIGINS=["https://app.example.com"]

DATABASE_URL=postgresql+asyncpg://...
REDIS_URL=redis://...

JWT_SECRET=...
ACCESS_TOKEN_LIFETIME_SECONDS=900

MEDIA_BACKEND=s3
S3_BUCKET_MEDIA=...
S3_REGION=...
S3_ENDPOINT_URL=
CDN_BASE_URL=https://cdn.example.com
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_URL_ENDPOINT=

ENABLE_AI_ENRICHMENT=true
QUEUE_NAME=media-platform
MAX_UPLOAD_SIZE_BYTES=52428800

OTEL_EXPORTER_OTLP_ENDPOINT=...
LOG_LEVEL=INFO
```

### Deployment guidance

- run FastAPI in containers
- keep one API container image and one worker image from the same codebase
- place Nginx or Traefik in front for TLS termination, gzip, body limits, and static policy headers
- run migrations as a discrete release step, not at app startup
- prefer horizontal scaling for API and worker processes

## Section 9: Migration roadmap

The migration should preserve the current repo and avoid a rewrite.

### Phase 1: stabilize MVP

Goals:

- make the current codebase reliable and configurable
- keep legacy routes working
- align local and CI setup

Schema changes:

- keep current initial schema
- add missing indexes
- add upload audit and request ID fields where cheap

API changes:

- keep `/upload`, `/feed`, `/posts/{id}` legacy routes
- document `/v1` as the primary contract

Infra changes:

- use Compose for PostgreSQL and Redis
- enforce `.env` use
- add API health and DB health checks

Risks:

- frontend and API drift
- SQLite/PostgreSQL parity issues

Acceptance criteria:

- all existing flows pass in CI
- config comes only from settings
- app runs cleanly against PostgreSQL locally

### Phase 2: production backend foundation

Goals:

- finish modular monolith boundaries
- move to PostgreSQL-first local development
- add upload sessions and outbox events

Schema changes:

- add `user_profiles`
- add `media_variants`
- add `audit_logs`
- add `outbox_events`

API changes:

- add signed upload session APIs
- add paginated `/v1/posts`, `/v1/feed`, `/v1/notifications`

Infra changes:

- object storage bucket
- reverse proxy
- staging environment

Risks:

- file lifecycle complexity
- migration pressure on legacy frontend

Acceptance criteria:

- uploads no longer stream through the API for production paths
- audit logs exist for admin actions
- staging deploy is automated

### Phase 3: social graph and engagement

Goals:

- complete comments, bookmarks, follows, notifications
- add profile pages and creator surfaces

Schema changes:

- add `user_privacy_settings`
- add `notification_deliveries`
- add `post_daily_metrics`

API changes:

- profile feed
- notification preferences
- creator analytics endpoints

Infra changes:

- async notification queue
- cache hot profile and feed reads in Redis

Risks:

- notification fanout amplification
- privacy edge cases on follower-only content

Acceptance criteria:

- follow graph affects feed visibility correctly
- notifications are durable and markable as read
- creator analytics reflect engagement totals accurately

### Phase 4: AI Media Intelligence Layer

Goals:

- productionize captioning, OCR, ASR, tagging, embeddings, moderation
- make enriched media searchable and explainable

Schema changes:

- add `media_analysis_runs`
- add `media_text_artifacts`
- add `media_tags`
- add `media_embeddings`
- add `media_safety_scores`

API changes:

- semantic search
- related content
- creator topic insights
- moderation signal inspection

Infra changes:

- dedicated AI enrichment worker pool
- provider credentials and budget controls
- vector indexes in PostgreSQL

Risks:

- inference latency and cost
- false positives in moderation
- rerun strategy when models change

Acceptance criteria:

- every published asset has enrichment state tracking
- search can find media by semantic meaning, not only literal text
- moderation queue can inspect AI signals and raw user reports together

### Phase 5: recommendations, moderation, and monetization

Goals:

- move from chronological feed to ranking-ready recommendations
- add policy enforcement workflows
- prepare for future monetization surfaces

Schema changes:

- add `feed_events`
- add `creator_daily_metrics`
- add `moderation_actions`

API changes:

- ranked home feed behind feature flag
- related creators and topics
- sponsor or commerce hooks later if needed

Infra changes:

- feature store views or materialized aggregates
- experimentation framework
- budget and queue priority controls

Risks:

- ranking regressions
- explainability gaps
- abuse adaptation once distribution increases

Acceptance criteria:

- ranked feed can be toggled per environment
- moderation actions are audited and reversible
- recommendation quality beats chronological baseline in defined metrics

## Section 10: First implementation milestone with exact tasks

This should be the next concrete milestone for this repo.

### Milestone name

Production Foundation Sprint

### Exact tasks

1. Move local development default from SQLite to PostgreSQL in `app/config.py`, while keeping SQLite only for isolated tests.
2. Split `app/services/posts.py` into `app/domains/media/service.py`, `app/domains/posts/service.py`, and `app/domains/feed/service.py`.
3. Add upload-session models, schemas, and routes so the API can support direct-to-object-storage uploads.
4. Add `audit_logs` and `outbox_events` models plus Alembic migration `0002`.
5. Replace the single `MediaIntelligence` table with bridge-compatible normalized tables while keeping a compatibility read model for existing responses.
6. Add Redis-backed rate limiting middleware.
7. Add structured request logging with request IDs and correlation IDs across API and worker jobs.
8. Add PostgreSQL integration tests and keep SQLite only for fast unit tests.
9. Freeze `frontend.py` as legacy-only and create a new `web/` workspace for the Next.js frontend.
10. Add API docs for upload session, post creation, feed pagination, and moderation overview.

### Definition of done

- direct upload session flow exists in staging
- PostgreSQL is the default app path
- worker jobs are idempotent and observable
- legacy Streamlit flow still works behind the compatibility layer

## Section 11: Suggested repo structure

```text
.
├── app
│   ├── api
│   │   ├── deps
│   │   ├── errors
│   │   ├── router.py
│   │   └── routes
│   ├── core
│   │   ├── config.py
│   │   ├── logging.py
│   │   ├── security.py
│   │   ├── observability.py
│   │   └── rate_limit.py
│   ├── db
│   │   ├── base.py
│   │   ├── session.py
│   │   ├── migrations
│   │   └── repositories
│   ├── domains
│   │   ├── identity
│   │   ├── profiles
│   │   ├── media
│   │   ├── posts
│   │   ├── engagement
│   │   ├── social_graph
│   │   ├── feed
│   │   ├── search
│   │   ├── intelligence
│   │   ├── moderation
│   │   ├── notifications
│   │   ├── analytics
│   │   └── admin
│   ├── integrations
│   │   ├── storage
│   │   ├── ai
│   │   ├── moderation
│   │   └── notifications
│   └── workers
├── web
│   ├── app
│   ├── components
│   ├── features
│   ├── lib
│   ├── styles
│   └── tests
├── tools
│   └── admin-streamlit
├── alembic
├── docs
├── infra
│   ├── docker
│   ├── nginx
│   ├── terraform
│   └── monitoring
└── tests
    ├── unit
    ├── integration
    ├── contract
    └── load
```

## Section 12: Risks, tradeoffs, and future expansion

### Major tradeoffs

- Modular monolith first is correct here. It reduces coordination cost and keeps migrations simple, but requires discipline around module boundaries.
- PostgreSQL plus `pgvector` is the right first search stack. It avoids premature polyglot persistence, but you should revisit dedicated search or vector infrastructure only when query volume and recall requirements justify it.
- Keeping ImageKit as the delivery layer is pragmatic because the repo already has it. The long-term system of record should still be object storage you control.
- `arq` is a good fit now. If workflow orchestration becomes much more complex, Temporal or Celery may become reasonable later, but not yet.

### Key risks

- AI enrichment cost can outgrow creator value if every asset is processed at maximum depth.
- moderation automation can create false positives without reviewer tooling and policy versioning.
- feed ranking can damage trust if chronological fallback and explainability are missing.
- direct upload flows increase reliability but also increase edge-case complexity around finalize, retries, and orphaned objects.

### Expansion seams

- extract `intelligence` into a separate service only when provider traffic, GPU workloads, or team structure require it
- extract `feed` only when ranking and fanout become independently scaled workloads
- add mobile clients once the upload-session and media intelligence contracts are stable
- add paid creator tools after analytics, moderation, and ranking are trustworthy

### Recommended north star

Do not optimize for “many services”. Optimize for durable domain boundaries, explicit event contracts, and trustworthy data. That is what will let this codebase scale without a rewrite.

## Reference documentation

- FastAPI deployment concepts: https://fastapi.tiangolo.com/deployment/concepts/
- FastAPI deployment guide: https://fastapi.tiangolo.com/deployment/
- Pydantic Settings: https://docs.pydantic.dev/2.0/usage/pydantic_settings/
- `arq` worker documentation: https://arq-docs.helpmanual.io/
- Next.js App Router docs: https://nextjs.org/docs/app
- `pgvector` project documentation: https://github.com/pgvector/pgvector
- OpenTelemetry Python instrumentation: https://opentelemetry.io/docs/zero-code/python/
