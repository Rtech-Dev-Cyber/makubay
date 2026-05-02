# 🔥 Firebase Auth Setup Guide for MakuBay

## ✅ Step 1 — Firebase Project Created
Project ID: `makubay-46fa6`

## ✅ Step 2 — Client Config Added
All `NEXT_PUBLIC_FIREBASE_*` variables are pre-filled in `.env.local`.

---

## ⏳ Step 3 — Enable Authentication Providers

1. Go to [Firebase Console → makubay-46fa6 → Authentication](https://console.firebase.google.com/project/makubay-46fa6/authentication)
2. Click **Get started**
3. Enable **Email/Password**:
   - Sign-in providers → Email/Password → toggle **Enable** → Save
4. Enable **Google**:
   - Sign-in providers → Google → toggle **Enable** → add a support email → Save

---

## ⏳ Step 4 — Get Service Account Key (for Firebase Admin)

1. Go to [Project Settings → Service accounts](https://console.firebase.google.com/project/makubay-46fa6/settings/serviceaccounts/adminsdk)
2. Click **Generate new private key** → **Generate key**
3. Open the downloaded JSON file and fill in `.env.local`:

```
FIREBASE_CLIENT_EMAIL=   # "client_email" field from the JSON
FIREBASE_PRIVATE_KEY=    # "private_key" field — paste it exactly, quotes and all
```

> ⚠️ Keep this file secret. Never commit it to Git.

---

## ⏳ Step 5 — Generate Session Secret

Run this in your terminal and paste the output as `SESSION_SECRET` in `.env.local`:

```bash
openssl rand -hex 32
```

---

## ⏳ Step 6 — Add Your MongoDB URI

Fill in `MONGODB_URI` in `.env.local` with your Atlas connection string.

---

## ⏳ Step 7 — Add Authorized Domains in Firebase (for Vercel)

1. Go to [Authentication → Settings → Authorized domains](https://console.firebase.google.com/project/makubay-46fa6/authentication/settings)
2. Add your Vercel deployment URL: `your-app.vercel.app`

---

## ⏳ Step 8 — Deploy to Vercel

Add all variables from `.env.local` to **Vercel → Settings → Environment Variables**.

For `FIREBASE_PRIVATE_KEY`, paste the full value including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`. Vercel handles the newlines correctly.

---

## Run Locally

```bash
pnpm install
pnpm dev
```

---

## Architecture

| Layer | Technology |
|---|---|
| Auth | Firebase Auth (Email/Password + Google) |
| Session | HTTP-only signed JWT cookie (`jose`) |
| Database | MongoDB / Mongoose |
| Middleware | Edge-compatible (no Node.js deps) |

### Auth Flow
1. User signs in via Firebase SDK (client-side)
2. Client sends Firebase ID token → `POST /api/auth/session`
3. Server verifies with Firebase Admin, upserts user in MongoDB, sets session cookie
4. All API routes read the cookie via `getSession()` — no Firebase SDK needed server-side
