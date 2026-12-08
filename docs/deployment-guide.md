# Deployment Guide (Part 4)

## 1. MongoDB Atlas (Free Tier)
1. Create a free **M0** cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for cloud PaaS like Render).
3. Copy the connection string: `mongodb+srv://<user>:<password>@cluster.mongodb.net/skillnest`.

## 2. Backend API → Render (Free Web Service)
1. Push `skillnest-platform` to a GitHub repository.
2. On Render, create **New → Web Service**, select your repo, and set **Root Directory** to `backend`.
3. **Build Command:** `npm install && npm run build`
4. **Start Command:** `npm start`
5. **Environment Variables:**
   - `NODE_ENV=production`
   - `MONGO_URI=<your-atlas-uri>`
   - `JWT_SECRET=<random-32+-char-string>`
   - `CORS_ORIGIN=https://<your-vercel-domain>.vercel.app`
   - `AUTO_SEED=true` (seeds demo admin, demo student, and 6 courses on first boot)
6. Verify live health check: `https://<your-render-app>.onrender.com/api/v1/health`.

## 3. React Frontend → Vercel (Free)
1. On Vercel, import the same GitHub repository and set **Root Directory** to `frontend`.
2. **Framework Preset:** Vite (`npm run build`, output `dist`).
3. **Environment Variable:**
   - `VITE_API_BASE_URL=https://<your-render-app>.onrender.com/api/v1`
4. Add a `vercel.json` SPA rewrite if deep-linking directly to `/courses/:id` (already straightforward in Vercel or via `frontend/vercel.json`).

## 4. WordPress Marketing Site
- Deploy on Hostinger (or Pantheon/WordPress.com if approved) and point the **Courses** CTA buttons to your live Vercel URL.
