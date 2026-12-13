# Nepmart - MERN Stack Ecommerce Platform

## 🌐 Live Demo
- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Admin Panel:** [http://localhost:5174](http://localhost:5174)
- **Backend API:** [http://localhost:8000/api](http://localhost:8000/api)

## 📖 Description
Nepmart is a complete e-commerce platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js). It features a customer-facing store, admin dashboard, and secure payment integration with eSewa.

## ✨ Features
- User authentication & authorization, including Google OAuth login
- Product catalog with search/filter
- Shopping cart & wishlist
- Secure checkout with eSewa payment
- Order management system
- Admin dashboard for management
- Personalized recommendations
- Responsive design

## 🛠️ Tech Stack
- **Frontend:** React, Material-UI, Tailwind CSS
- **Backend:** Node.js, Express.js, MongoDB
- **Payment:** eSewa API integration
- **Storage:** Cloudinary, Multer
- **Auth:** JWT, Bcrypt

## 🚀 Quick Start

### Prerequisites
- Node.js 22.12+ (Node 24 recommended)
- MongoDB
- npm

### Install and configure

```bash
npm install
```

Copy each example file to its local `.env` and fill in your own values:

- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env`
- `admin/.env.example` → `admin/.env`

The server template documents every MongoDB, JWT, email, Cloudinary, eSewa, and Google setting. Local `.env` files are ignored by Git. Never commit real credentials.

### Google login

1. In Google Cloud Console, create an **OAuth client ID** of type **Web application**.
2. Add `http://localhost:5173` to **Authorized JavaScript origins**. No redirect URI is needed for the Google button flow used here.
3. Set the same client ID as `GOOGLE_CLIENT_ID` in `server/.env` and `VITE_GOOGLE_CLIENT_ID` in `client/.env`.
4. Restart the server and client after changing either value.

The client receives a Google ID credential. The server verifies it with `google-auth-library` before creating or linking a verified user and issuing the app's normal JWT session. Do not put a Google client secret in any Vite environment file.

### Run

```bash
# All three apps
npm run dev

# Or individually
npm run server    # API on port 8000
npm run client    # Storefront on port 5173
npm run admin     # Admin panel on port 5174
```

### QA

```bash
npm test          # Server and React tests
npm run lint      # Client and admin lint
npm run build     # Client and admin production builds
```

See `TESTING.md` for test conventions.