# NewsWave — Setup Guide

## Quick Start (No login, mock data only)

```bash
npm install
npm run dev
# Open http://localhost:3000
```

Works immediately. No accounts needed. Uses mock news data.

---

## Full Setup (Google login + real database)

### Step 1 — Create a free Neon database

1. Go to [neon.tech](https://neon.tech) → Sign up free (no credit card)
2. Create a new project → give it any name
3. Go to **Connection Details** → copy both connection strings:
   - **Pooled connection** → this is your `DATABASE_URL`
   - **Direct connection** → this is your `DIRECT_URL`

### Step 2 — Create Google OAuth credentials

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (or use existing)
3. Go to **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
4. Application type: **Web application**
5. Add Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://yourdomain.com/api/auth/callback/google` (production)
6. Copy **Client ID** and **Client Secret**

### Step 3 — Create GitHub OAuth (optional)

1. Go to [github.com/settings/developers](https://github.com/settings/developers)
2. **New OAuth App**
3. Homepage URL: `http://localhost:3000`
4. Callback URL: `http://localhost:3000/api/auth/callback/github`
5. Copy **Client ID** and generate a **Client Secret**

### Step 4 — Create your `.env.local` file

```bash
cp env.example .env.local
```

Fill in the values:

```env
AUTH_SECRET=<run: openssl rand -base64 32>

DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require&pgbouncer=true
DIRECT_URL=postgresql://...neon.tech/neondb?sslmode=require

GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxx

GITHUB_CLIENT_ID=xxxx          # optional
GITHUB_CLIENT_SECRET=xxxx      # optional

NEXT_PUBLIC_NEWS_API_KEY=xxxx  # optional, get free key at newsapi.org
```

### Step 5 — Run database migrations

```bash
npx prisma generate
npx prisma db push
```

### Step 6 — Start the app

```bash
npm run dev
```

---

## Architecture

| Layer | Technology | Cost |
|---|---|---|
| Frontend | Next.js 15 + TailwindCSS | Free |
| Auth | NextAuth v5 (Google + GitHub) | Free |
| Database | Neon Serverless Postgres | Free (0.5 GB) |
| News data | NewsAPI + mock fallback | Free (500 req/day) |

## Data stored in the database

| Table | What's saved |
|---|---|
| `User` | Name, email, profile picture, age, onboarded flag |
| `Account` | OAuth tokens (managed by NextAuth) |
| `Session` | Login sessions (managed by NextAuth) |
| `UserInterest` | Selected news categories per user |
| `Bookmark` | Saved articles (title, URL, source, category) |
| `ReadHistory` | Article IDs the user has opened |

## Guest mode (no login)

All data (interests, bookmarks, read history) is stored in **localStorage**.  
Users can click "Sign in with Google" at any time to upgrade to a real account.
