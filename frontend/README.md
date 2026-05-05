# giniV Frontend

Production-grade Next.js frontend for the FastAPI media-sharing backend.

## Stack

- Next.js 16.2 with App Router
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui component patterns
- Lucide icons
- React Hook Form + Zod
- TanStack Query
- next-themes

## Setup

1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Install dependencies:

```bash
cd frontend
npm install
```

3. Run the frontend:

```bash
npm run dev
```

4. Ensure the FastAPI backend is running on the URL defined by `API_BASE_URL`.

## shadcn/ui

The repo already includes `components.json` and shadcn-compatible component structure.

If you want to add more shadcn components later, run:

```bash
npx shadcn@latest add button card input textarea avatar
```

For Next.js 16.2 this project already uses:

- App Router
- RSC-first structure
- CSS variables
- Tailwind CSS v4-compatible global styling

## SEO assets

- `app/icon.svg`
- `app/apple-icon.tsx`
- `app/opengraph-image.tsx`
- `app/twitter-image.tsx`
- `app/manifest.ts`
- `app/robots.ts`
- `app/sitemap.ts`
