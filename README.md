# BLACK DIAMONDS SHOP

Premium Minecraft digital marketplace — plugins, maps, configs, Skript scripts and 3D models.
Built with **Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + Drizzle ORM + PostgreSQL**.

## Features
- Product catalog with categories, search and sorting
- User accounts (register / login, scrypt-hashed passwords, session cookies)
- Cart, coupons, orders + license keys and instant downloads
- Rewards / points system with daily claims
- Support ticket system
- Admin dashboard
- Live "players online" presence counter

## Local development
```bash
npm install
cp .env.example .env        # then fill in DATABASE_URL
npx drizzle-kit push        # create tables
npm run dev                 # http://localhost:3000
```

## Environment variables
| Key | Required | Notes |
|---|---|---|
| `DATABASE_URL` | ✅ | Postgres connection string (Neon / Vercel Postgres / Supabase) |
| `NEXT_PUBLIC_DISCORD_URL` | optional | Discord invite link |

## Deploy
Connected to Vercel — every push to `main` deploys to production.
Set `DATABASE_URL` in Vercel → Project → Settings → Environment Variables, then run
`npx drizzle-kit push` once against that database to create the tables.

The **first registered account becomes the admin.**

## Images
Put assets in `public/images/` — see `public/images/README.txt` for expected filenames.
