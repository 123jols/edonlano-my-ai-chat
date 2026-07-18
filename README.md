# My AI Chat

Your own personal Claude/ChatGPT — switch models mid-chat, it remembers past
conversations, you can upload documents to chat with, and it supports voice
in and out. Deployable to Vercel for free.

## 1. Local setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:
- `ANTHROPIC_API_KEY` — from https://console.anthropic.com/settings/keys
- `OPENAI_API_KEY` — from https://platform.openai.com/api-keys
- Leave `DATABASE_URL="file:./dev.db"` for local dev
- Set `APP_PASSWORD` to anything for local dev, or leave blank to skip the login prompt locally

```bash
npx prisma generate
npx prisma db push   # creates the local dev.db SQLite file
npm run dev
```

Open http://localhost:3000.

## 2. Deploying to Vercel (so you can use it from your phone anywhere)

**Database:** Vercel's serverless functions can't write to a local SQLite
file, so use [Turso](https://turso.tech) (free tier, SQLite-compatible):

```bash
npm install -g turso
turso auth signup          # or login
turso db create my-ai-chat
turso db show my-ai-chat --url          # -> DATABASE_URL
turso db tokens create my-ai-chat       # -> DATABASE_AUTH_TOKEN
```

Push your schema to it once:
```bash
DATABASE_URL="<turso-url>" DATABASE_AUTH_TOKEN="<token>" npx prisma db push
```

**Deploy:**
```bash
npm install -g vercel
vercel
```
Then in the Vercel project dashboard → Settings → Environment Variables, add:
- `ANTHROPIC_API_KEY`
- `OPENAI_API_KEY`
- `DATABASE_URL` (the Turso libsql:// URL)
- `DATABASE_AUTH_TOKEN` (the Turso token)
- `APP_PASSWORD` (this gates your whole app with a browser login prompt —
  important since it'll be a public URL)

Redeploy after adding env vars: `vercel --prod`.

## What's included

- **Model switching** — toggle Claude / ChatGPT per message, right in the header
- **Memory** — every conversation is saved to the database and reloadable from the sidebar
- **Document chat (RAG)** — click 📎 to upload a PDF/DOCX/TXT; it's chunked,
  embedded (OpenAI `text-embedding-3-small`), and the most relevant chunks
  are pulled into context automatically when you ask about it
- **Voice input** — 🎙 uses the browser's built-in speech recognition (Chrome works best)
- **Voice output** — toggle "Voice on" to have replies read aloud via the browser's TTS
- **Password gate** — basic auth via `APP_PASSWORD` so randoms can't hit your API keys

## Notes / things to adjust

- `lib/openai.ts` uses `gpt-5.2` as a placeholder model string — swap it for
  whatever model name your OpenAI account currently has access to.
- `lib/claude.ts` uses `claude-sonnet-4-6` — check
  https://docs.claude.com for the latest model name if this changes.
- RAG here does similarity search in JS across all chunks, which is fine for
  personal-scale document counts (dozens of docs). If you start uploading
  hundreds of documents, look at Turso's native vector search instead.
- The password gate is basic HTTP auth — good enough to keep a personal tool
  private, not meant for anything more sensitive than that.
