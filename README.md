# Rommar T. Samonte — Portfolio & Admin Studio (Next.js + Tailwind + Framer Motion)

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` (already configured locally) and set your Web3Forms key & admin passcode:
   ```env
   ADMIN_PASSWORD=rommar-admin-2026
   ADMIN_SECRET=replace-with-a-random-long-secret
   NEXT_PUBLIC_WEB3FORMS_KEY=your-web3forms-key
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Hidden Admin Portal (`/admin`)
- Open `http://localhost:3000/admin` (or press `Ctrl + Shift + A`, or click `>_ Rommar.dev` in the footer 5 times).
- Sign in with `ADMIN_PASSWORD` to upload/change your profile photo, resume PDF, projects, project screenshots, certificates, awards/achievements, education, experience, tech stack, Spotify playlist/tracks, and moderate visitor comments.
- Edits save to `data/portfolio.json` and uploaded files save to `public/uploads/`.

## Deploying to Vercel
- Push to GitHub and import into Vercel.
- Set `ADMIN_PASSWORD`, `ADMIN_SECRET`, and `NEXT_PUBLIC_WEB3FORMS_KEY` in Vercel Environment Variables.
- Note: Vercel serverless functions use a read-only filesystem at runtime, so either edit locally and push `data/portfolio.json` + `public/uploads/` to GitHub, or connect persistent storage (e.g., Vercel Blob/KV).
