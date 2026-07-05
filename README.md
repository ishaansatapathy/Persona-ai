# PersonaAI

AI-powered mentor chat that simulates conversations with **Hitesh Choudhary** and **Piyush Garg** — their tone, teaching style, and personality — using role-play prompting and OpenAI.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fishaansatapathy%2FPersona-ai&env=OPENAI_API_KEY,OPENAI_MODEL,YOUTUBE_API_KEY,YOUTUBE_CHANNEL_IDS&envDescription=API%20keys%20for%20OpenAI%20and%20YouTube&envLink=https%3A%2F%2Fgithub.com%2Fishaansatapathy%2FPersona-ai%23setup&project-name=persona-ai&repository-name=Persona-ai)

> This is an unofficial fan/education project. It is **not** affiliated with or endorsed by the creators.

## Features

- **Persona chat** — talk to Hitesh or Piyush in character (Hinglish, calm mentor energy, etc.)
- **Role-play prompts** — system prompts tuned per mentor (`src/lib/prompts/`)
- **YouTube video search** — when you explicitly ask for a video/series, relevant videos appear as cards below the reply
- **Smart channel routing (Hitesh)**
  - Hinglish requests → **Chai aur Code**
  - English requests → **Hitesh Choudhary** channel
- **Piyush** → videos from his channel only
- **Stop button** — cancel a response mid-generation
- **Dark, hand-drawn UI** — minimal chaipoll-inspired aesthetic

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [OpenAI API](https://platform.openai.com/)
- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- TypeScript + Tailwind CSS v4

## Prerequisites

- Node.js 18+
- OpenAI API key
- YouTube Data API v3 key (only needed for video recommendations)

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/ishaansatapathy/Persona-ai.git
cd Persona-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment variables

Copy the example file and fill in your keys:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini

YOUTUBE_API_KEY=your-youtube-api-key-here
YOUTUBE_CHANNEL_IDS=UCNQ6FEtztATuaVhZKCY28Yw,UCXgGY0wkgOzynnHvSEVmE3A,UCf9T51_FmMlfhiGpoes0yFA
```

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | From [OpenAI API keys](https://platform.openai.com/api-keys) |
| `OPENAI_MODEL` | No | Default: `gpt-4o-mini` |
| `YOUTUBE_API_KEY` | For videos | From [Google Cloud Console](https://console.cloud.google.com/apis/credentials) — enable **YouTube Data API v3** |
| `YOUTUBE_CHANNEL_IDS` | No | Fallback IDs; persona-specific IDs live in `src/lib/personas.ts` |

**Never commit `.env.local`** — it is already in `.gitignore`.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Production build

```bash
npm run build
npm start
```

## YouTube API setup (Google Cloud)

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/)
2. Enable **YouTube Data API v3** (not Analytics / Reporting)
3. Create an **API key**
4. Under **API restrictions**, limit the key to **YouTube Data API v3**
5. Application restriction: **None** is fine for local/server-side use (the key runs on the Next.js server, not in the browser)
6. Paste the key into `.env.local`

## When do videos show up?

Videos appear **only** when you explicitly ask — for example:

- *"nodejs ka video dikhao"*
- *"sir iska koi acha sa video"*
- *"meko node js ka yt series chahiye"*

Normal questions (e.g. *"express kya hai?"*) return text only — no video cards.

## YouTube channels

| Mentor | Channel | ID |
|--------|---------|-----|
| Hitesh (Hinglish) | Chai aur Code | `UCNQ6FEtztATuaVhZKCY28Yw` |
| Hitesh (English) | Hitesh Choudhary | `UCXgGY0wkgOzynnHvSEVmE3A` |
| Piyush Garg | Piyush Garg | `UCf9T51_FmMlfhiGpoes0yFA` |

Channel IDs are public. To change them, edit `src/lib/personas.ts`.

## Project structure

```
src/
├── app/
│   ├── api/chat/          # OpenAI + optional YouTube fetch
│   ├── api/youtube/search # Standalone YouTube search endpoint
│   ├── chat/[persona]/    # Chat page
│   └── page.tsx             # Landing — pick a mentor
├── components/
│   ├── ChatWindow.tsx
│   ├── PersonaCard.tsx
│   └── VideoCards.tsx
└── lib/
    ├── personas.ts          # Mentor config + channel IDs
    ├── youtube.ts           # Video detection + search
    └── prompts/             # Role-play system prompts
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm start` | Run production server |
| `npm run lint` | ESLint |

## Troubleshooting

**`Cannot find module './xxx.js'` (Next.js cache error)**

```bash
# Stop dev server, then:
Remove-Item -Recurse -Force .next   # Windows PowerShell
# rm -rf .next                      # macOS / Linux
npm run dev
```

**Videos not showing**

- Confirm `YOUTUBE_API_KEY` is set in `.env.local`
- Restart the dev server after changing env vars
- Use explicit video language (*video*, *yt*, *series*, *dikhao*, etc.)

**Port already in use**

Next.js will pick the next free port (3001, 3002, …). Check the terminal for the actual URL.

## Deploy (Vercel)

Repo is ready for [Vercel](https://vercel.com) — best fit for Next.js.

### Option A — One-click (recommended)

1. Click **Deploy with Vercel** button at the top of this README (or [open import link](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fishaansatapathy%2FPersona-ai))
2. Sign in with GitHub
3. Add environment variables:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` → `gpt-4o-mini`
   - `YOUTUBE_API_KEY`
   - `YOUTUBE_CHANNEL_IDS` → (optional, defaults exist in code)
4. Click **Deploy**

### Option B — Vercel dashboard

1. [vercel.com/new](https://vercel.com/new) → Import `ishaansatapathy/Persona-ai`
2. Framework preset: **Next.js** (auto-detected)
3. Add the same env vars under **Environment Variables**
4. Deploy

### Option C — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

Set env vars in the [Vercel project settings](https://vercel.com/docs/projects/environment-variables) or via:

```bash
vercel env add OPENAI_API_KEY
vercel env add YOUTUBE_API_KEY
```

After deploy, every `git push` to `main` can auto-redeploy if GitHub integration is connected.

## License

Private / educational use. Respect the real creators' content and trademarks.
