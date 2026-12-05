# HarborLearn Deployment Guide (Supabase + Vercel / Netlify)

This guide sets up permanent multi-device sync, compressed avatar uploads, and cross-device daily YouTube study videos across phones, tablets, and desktop browsers.

---

## 1. Supabase Setup (PostgreSQL, Auth, Storage & Edge Function)

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute the full contents of [`supabase/schema.sql`](supabase/schema.sql). This creates:
   - `profiles` (learner profiles, settings, enabled modules, pinned/hidden video preferences)
   - `semester_queue` (persistent sequential queue & `completed_video_ids`)
   - `completed_questions` (permanent non-repeating question history)
   - `session_logs` (completed lesson/routine history)
   - `daily_topic_videos` (shared daily verified YouTube cache keyed by `topic_id`, `date_key`)
   - `blocked_video_ids` (self-healing registry of broken/unembeddable videos reported by any device)
   - `avatars` public Storage bucket with authenticated upload policies.
3. Deploy the CORS-enabled `fetch-daily-videos` Edge Function using the Supabase CLI:
   ```bash
   supabase login
   supabase link --project-ref <YOUR_PROJECT_REF>
   supabase secrets set YOUTUBE_API_KEY=<YOUR_YOUTUBE_DATA_API_V3_KEY>
   supabase functions deploy fetch-daily-videos --no-verify-jwt
   ```
   > **Note on YouTube API Key Restrictions**: Because the Edge Function calls YouTube server-side from Supabase, your `YOUTUBE_API_KEY` does **not** need HTTP referrer restrictions—meaning mobile phones on cellular/Wi-Fi and any deployed domain work reliably.

---

## 2. Environment Variables (`.env.local` / Hosting Dashboard)

Copy `.env.example` and configure:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase Anon Public Key
- `YOUTUBE_API_KEY` (and optionally `VITE_YOUTUBE_API_KEY` / `NEXT_PUBLIC_VITE_YOUTUBE_API_KEY`) — fallback key for local Next.js `/api/youtube` or direct client verification if the Edge Function isn't deployed yet.

---

## 3. Deploy Frontend to Vercel or Netlify

### Vercel
1. Connect your repository in Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `YOUTUBE_API_KEY` under **Project Settings -> Environment Variables**.
3. Deploy (`next build`).

### Netlify
1. Connect your repository in Netlify (Next.js Runtime is auto-detected).
2. Set build command `npm run build` and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `YOUTUBE_API_KEY` under **Site Configuration -> Environment Variables**.
3. Deploy and open the live URL from any phone or desktop browser.
