# Deployment Guide

Deploy this MERN e-commerce project with:

- **Backend API** â†’ Render (free tier)
- **Storefront Frontend** â†’ Vercel (free tier)
- **Admin Dashboard** â†’ Vercel (free tier)
- **Database** â†’ MongoDB Atlas (free tier)

---

## Project Names (use these so you can identify them)

| Project | Platform | Name |
|---------|----------|------|
| Backend API | Render | `mern-ecommerce-api` |
| Storefront | Vercel | `mern-stack-ecommerce-nepmart` |
| Admin Dashboard | Vercel | `mern-stack-ecommerce-admin-dashboar` |

---

## Prerequisites

1. Push your code to GitHub.
2. Create a free MongoDB Atlas cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
3. Get your Atlas connection string (`MONGODB_URI`).
4. Get Cloudinary credentials (image upload) â€” optional but needed for product images.

---

## Step 1: Deploy Backend on Render

### Option A: Using `render.yaml` (auto-configured)

A `render.yaml` is already at the repo root. Render will detect it when you connect your GitHub repo.

### Option B: Manual setup in Render dashboard

1. Go to [Render](https://render.com) â†’ **New â†’ Web Service**
2. Connect GitHub â†’ select this repo
3. Configure:
   - **Name:** `mern-ecommerce-api`
   - **Runtime:** Node
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add these **Environment Variables** (fill in your own values):

| Variable | Example Value |
|----------|---------------|
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `MONGODB_URI` | `mongodb+srv://...` |
| `SECRET_KEY_ACCESS_TOKEN` | `<long random string>` |
| `SECRET_KEY_REFRESH_TOKEN` | `<long random string>` |
| `JSON_WEB_TOKEN_SECRET_KEY` | `<long random string>` |
| `CORS_ORIGINS` | `https://mern-stack-ecommerce-nepmart.vercel.app,https://mern-stack-ecommerce-admin-dashboar.vercel.app` |
| `cloudinary_Config_Cloud_Name` | your cloud name |
| `cloudinary_Config_api_key` | your key |
| `cloudinary_Config_api_secret` | your secret |
| `OPENAI_API_KEY` | optional â€” for AI assistant |
| `GEMINI_API_KEY` | optional â€” for AI assistant |
| `ADMIN_NAME` | `Roshan Chawal` |
| `ADMIN_EMAIL` | `chawalroshan@gmail.com` |
| `ADMIN_PASSWORD` | `roshan123` |

5. Deploy. Render gives you a URL like:  
   `https://mern-ecommerce-api.onrender.com`

---

## Step 2: Seed the Admin Account

After the backend is live, create the admin user so you can log in to the admin panel:

```bash
# Run locally against your production Atlas DB
ADMIN_NAME="Roshan Chawal" ADMIN_EMAIL=chawalroshan@gmail.com ADMIN_PASSWORD=roshan123 npm run seed:admin --prefix server
```

Or use the **Shell** in your Render service dashboard and run:

```bash
npm run seed:admin
```

Admin credentials:
- **Email:** `chawalroshan@gmail.com`
- **Password:** `roshan123`
- **Role:** `ADMIN`

---

## Step 3: CORS allowlist (Backend)

The API only answers cross-origin requests from first-party frontends. If the
frontend's origin is not allowed, the API still returns `200` to `curl` (no
`Origin` header) but sends **no** `Access-Control-Allow-Origin` header, so the
browser throws away the response and every page looks empty. POST/PUT/DELETE
from a foreign origin is rejected outright with `403 Origin not allowed`.

Built-in, no configuration needed:

- `https://mern-stack-ecommerce-nepmart.vercel.app` (storefront)
- `https://mern-stack-ecommerce-admin-dashboar.vercel.app` (admin)

Any Vercel hostname starting with `mern-stack-ecommerce-` is also accepted
(production aliases, renamed projects and `*-git-main-*` preview deployments
all match), so a new deployment of this repo does not need a Render change.

Local dev origins (`http://localhost:5173`, `http://localhost:5174`) are only
allowed when `NODE_ENV` is not `production`.

**Custom domain?** Add it on Render, comma separated, no trailing slash:

```
CORS_ORIGINS=https://nepmart.com,https://www.nepmart.com
```

A quick way to test from any machine — the last two lines must be non-null and
not `403`:

```bash
curl -i -H "Origin: https://your-frontend.example" \
  https://mern-ecommerce-api-fjbs.onrender.com/api/product/getAllProducts
```

---

## Step 4: Deploy Frontends on Vercel

Deploy `client` and `admin` as **two separate Vercel projects**.

### Common settings for both

Add a `vercel.json` in each folder (already present or create them):

**`client/vercel.json`**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite"
}
```

**`admin/vercel.json`**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite"
}
```

### Project A: Storefront (`client`)

1. Go to [Vercel](https://vercel.com) â†’ **Add New â†’ Project**
2. Import this GitHub repo
3. **Framework Preset:** Vite
4. **Root Directory:** `client`
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist`
7. **Environment Variables:**
   - `VITE_API_URL` = `https://mern-ecommerce-api.onrender.com`
8. **Project Name:** `mern-stack-ecommerce-nepmart`
9. Deploy â†’ Live at: `https://mern-stack-ecommerce-nepmart.vercel.app`

### Project B: Admin Dashboard (`admin`)

1. Go to [Vercel](https://vercel.com) â†’ **Add New â†’ Project**
2. Import this GitHub repo
3. **Framework Preset:** Vite
4. **Root Directory:** `admin`
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist`
7. **Environment Variables:**
   - `VITE_API_URL` = `https://mern-ecommerce-api.onrender.com`
8. **Project Name:** `mern-stack-ecommerce-admin-dashboar`
9. Deploy â†’ Live at: `https://mern-stack-ecommerce-admin-dashboar.vercel.app`

---

## Step 5: Seed Blog Posts, Home Sliders + Admin Accounts

After the backend is live, seed the database:

```bash
# Run locally against your production Atlas DB
ADMIN_NAME="Roshan Chawal" ADMIN_EMAIL=chawalroshan@gmail.com ADMIN_PASSWORD=roshan123 npm run seed:admin --prefix server

# Or use Render dashboard â†’ your service â†’ Shell, then run:
npm run seed:admin
```

This creates:
- **Main admin**: `chawalroshan@gmail.com` / `roshan123`
- **Test admin** (temporary, 5-hour expiry): `testadmin@gmail.com` / `testAdmin123`
- **5 blog posts** seeded automatically
- **3 home sliders** seeded automatically (Big Saving Days Sale, New Arrivals, Free Delivery) so the home banner works and shows up in Admin â†’ Home Slides
- **8 categories + 19 demo products** seeded automatically, so no section of the storefront is empty

### Catalogue only

`seed:admin` seeds the catalogue too. To refresh just that part:

```bash
npm run seed:catalog --prefix server
```

The catalogue seed is idempotent and is the **single source of truth** for demo
data. Products are matched by name: an existing row keeps its `_id` and its
uploaded photos, and only the commercial fields (price, stock, rating, featured,
discount) are corrected. Re-running it repairs hand-edited records instead of
duplicating them.

---

## Step 6: Redeploy Frontends on Vercel

Both projects need redeploy to pick up the blog pages:

- **Storefront:** `https://mern-stack-ecommerce-nepmart.vercel.app` â†’ **Redeploy**
- **Admin:** `https://mern-stack-ecommerce-admin-dashboar.vercel.app` â†’ **Redeploy**

Make sure `VITE_API_URL` is set to your Render backend URL in both projects' Environment Variables.

---

## Live URLs

| Service | URL |
|---------|-----|
| Storefront | `https://mern-stack-ecommerce-nepmart.vercel.app` |
| Admin Panel | `https://mern-stack-ecommerce-admin-dashboar.vercel.app` |
| API | `https://mern-ecommerce-api-fjbs.onrender.com` |

---

## Step 7: Verify

| Link | What to check |
|------|---------------|
| `https://mern-stack-ecommerce-nepmart.vercel.app` | Storefront loads, blog section shows live posts, search works |
| `https://mern-stack-ecommerce-admin-dashboar.vercel.app` | Login with `chawalroshan@gmail.com` / `roshan123`, go to Blog Posts, create/edit blog |
| `https://mern-ecommerce-api-fjbs.onrender.com` | Returns `{"message":"server is running 10000"}` |
| `https://mern-ecommerce-api-fjbs.onrender.com/api/blog` | Returns list of 5 seeded blog posts |
| `https://mern-ecommerce-api-fjbs.onrender.com/api/sliders/active` | Returns the 3 seeded home sliders |
| `https://mern-ecommerce-api-fjbs.onrender.com/api/product/getAllProducts` | Returns the seeded catalogue (`totalPosts` should be non-zero) |

---

## Security Notes

- **Never commit `.env` files to GitHub.** They are already in `.gitignore`.
- Add real secrets only in the Render/Vercel dashboard environment variables.
- The default admin password (`roshan123`) is for portfolio/demo use only â€” change it before showing publicly.

---

## Auto-Deploy

Both Vercel and Render auto-deploy when you push to GitHub. No manual redeploy needed for future changes.
