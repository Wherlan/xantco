# 🚀 Xantco Transit

> Built by Nuelson Media Technologies

Full-stack Next.js 14 app for Xantco Transit — P2P Escrow, Universal Driver modes, Siren emergency dispatch, Logistics Admin portal.

## 🎮 Demo Credentials

| Role | Email | Password |
|---|---|---|
| Rider | `rider@xantco.demo` | `demo1234` |
| Driver | `driver@xantco.demo` | `demo1234` |
| Logistics Admin | `admin@xantco.demo` | `demo1234` |

## 🖥️ Local Dev

```bash
npm install
cp .env.example .env.local   # defaults work out of the box
npm run dev
# open http://localhost:3000
```

## 🚀 Deploy to Vercel

```bash
# Option 1: Vercel CLI
npm i -g vercel && vercel

# Option 2: Git push
git init && git add . && git commit -m "initial"
git remote add origin https://github.com/YOUR/xantco-transit.git
git push -u origin main
# then import at vercel.com/new
```

### Required Vercel Env Vars
| Variable | Value |
|---|---|
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` |

## Architecture

- **Next.js 14 App Router** with route groups: `(rider)`, `(driver)`, `(logistics)`
- **NextAuth v5** credentials auth — phone or email login
- **In-memory DB** in `lib/db.ts` — full escrow simulation, OTP, wallet logic
- **Zustand** for client state
- **Vercel** — zero-config deploy

## Simulated (cost-free)
- Payments → in-memory wallet with escrow hold/release
- OTP → shown as "demo hint" on screen
- GPS/Maps → animated SVG grid
- Emergency dispatch → countdown timer
- SMS → not sent (OTP displayed inline)
