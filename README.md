# Amr Shop — Frontend (`amr-shop-client`)

Next.js App Router storefront and admin dashboard for **Amr Shop**.

## Tech Stack

- **Framework**: Next.js `16.5.3` (App Router, JavaScript, React `19.3.1`)
- **Styling**: Tailwind CSS `4.3.3` (monochrome black/white/neutral-gray design system)
- **State & Networking**: React Context API (`AuthContext`, `CartContext`, `ToastContext`) + native `fetch` (`credentials: 'include'`)
- **Authentication**: `HttpOnly` cookie sessions + Google Identity Services (`Continue with Google`)

## Folder Structure

```text
src/
├── app/            # Storefront (/, /products, /cart, /checkout, /profile, /orders, /login, /register)
│                   # Admin (/admin, /admin/products, /admin/categories, /admin/orders, /admin/payments, /admin/users)
├── components/     # Navbar, MobileBottomNav, Footer, ProductCard, GoogleAuthButton, ui/*
├── context/        # AuthContext, CartContext, ToastContext
├── hooks/          # useAuth, useCart
├── lib/            # api.js (fetch helper + same-origin /api/v1 proxy handling)
└── services/       # API service modules per domain
```

## Local Setup

```bash
npm install
cp .env.example .env.local
```

Configure `amr-shop-client/.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api/v1`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Web Client ID (or `GOOGLE_CLIENT_ID` mapped via `next.config.mjs`) |

> Note: Never place `GOOGLE_CLIENT_SECRET` or backend API secrets in frontend environment files.

## Cross-Origin Cookie Proxy

`next.config.mjs` defines `/api/v1/:path*` rewrites to the backend origin, and `src/lib/api.js` automatically uses same-origin `/api/v1` in non-localhost browser environments so `HttpOnly` authentication cookies remain first-party when deployed on Vercel + Render.

## Scripts

```bash
npm run dev     # Start Next.js development server on http://localhost:3000
npm run lint    # Run ESLint
npm run build   # Build production bundle
npm start       # Serve production build
```
