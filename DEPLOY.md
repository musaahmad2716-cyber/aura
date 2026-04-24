# Aura — Full Deployment Guide
## Backend → Railway | Frontend → Netlify | DB → MongoDB Atlas | Images → Cloudinary

---

## STEP 1 — MongoDB Atlas (Free database)

1. Go to https://mongodb.com/atlas and create a free account
2. Create a free cluster (M0 — free forever)
3. Click "Database Access" → Add Database User
   - Username: `aura_user`, Password: save this
4. Click "Network Access" → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)
5. Click "Connect" → "Connect your application" → copy the connection string
   - It looks like: `mongodb+srv://aura_user:PASSWORD@cluster0.xxxxx.mongodb.net/aura`
   - Replace `<password>` with your actual password

---

## STEP 2 — Cloudinary (Free image storage)

1. Go to https://cloudinary.com and sign up free
2. From your dashboard, copy:
   - Cloud name
   - API Key
   - API Secret
3. Keep these for your .env

---

## STEP 3 — Deploy Backend on Railway

1. Go to https://railway.app and sign up with GitHub
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repo (push your code to GitHub first — see below)
4. Railway will auto-detect Node.js
5. Go to your service → "Variables" tab → add these:

```
PORT=5000
MONGO_URI=mongodb+srv://aura_user:PASSWORD@cluster0.xxxxx.mongodb.net/aura
JWT_SECRET=make_up_a_long_random_string_like_this_xk92nf8s
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=https://your-netlify-app.netlify.app
```

6. Go to "Settings" → "Networking" → "Generate Domain"
   - You'll get a URL like: `https://aura-backend.up.railway.app`
   - Save this — you need it for the frontend

---

## STEP 4 — Deploy Frontend on Netlify

1. In your frontend folder, create `.env.production`:
```
VITE_API_URL=https://aura-backend.up.railway.app/api
VITE_SOCKET_URL=https://aura-backend.up.railway.app
```

2. Build the frontend:
```bash
cd frontend
npm install
npm run build
```
This creates a `dist/` folder.

3. Go to https://netlify.com → "Add new site" → "Deploy manually"
4. Drag and drop the `dist/` folder
5. You'll get a URL like `https://amazing-name.netlify.app`
6. Go back to Railway and update `CLIENT_URL` to this Netlify URL

---

## STEP 5 — Push code to GitHub

```bash
# In your project root
git init
git add .
git commit -m "Initial commit — Aura social app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/aura-social.git
git push -u origin main
```

---

## STEP 6 — Set up backend for Railway root

Railway needs to know where your backend is. Add a `railway.json` in your backend folder:

```json
{
  "build": { "builder": "NIXPACKS" },
  "deploy": { "startCommand": "node server.js", "restartPolicyType": "ON_FAILURE" }
}
```

And make sure your backend `package.json` has:
```json
"scripts": {
  "start": "node server.js"
}
```

---

## LOCAL DEVELOPMENT (run everything on your machine)

### Backend:
```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
# Runs on http://localhost:5000
```

### Frontend:
```bash
cd frontend
npm install
cp .env.example .env
# .env already points to localhost:5000
npm run dev
# Runs on http://localhost:5173
```

---

## FOLDER STRUCTURE

```
aura/
├── backend/
│   ├── models/          User, Post, Story, Message, Notification
│   ├── routes/          auth, users, posts, stories, chat
│   ├── middleware/       auth.js, upload.js
│   ├── server.js         Main entry — Express + Socket.io
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/   Layout, PostCard, Avatar, StoriesBar, etc.
    │   ├── pages/        Feed, Explore, Profile, Chat, Notifications, Settings
    │   ├── context/      AuthContext
    │   └── utils/        api.js (axios), socket.js
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## WHAT'S BUILT

✅ User auth (signup, login, JWT)
✅ Profiles with avatar, bio, private/public toggle
✅ Follow / unfollow system
✅ Create posts with image upload (Cloudinary)
✅ Feed (posts from people you follow)
✅ Like & comment on posts
✅ Stories (24hr expiring, auto TTL index in MongoDB)
✅ Real-time chat (Socket.io) with typing indicators
✅ Group chats (create, add members)
✅ Image sharing in chat
✅ Explore page
✅ Search users
✅ Notifications (likes, comments, follows)
✅ Online user indicators

---

## TOTAL COST: $0
- MongoDB Atlas M0 = Free
- Cloudinary Free tier = 25GB storage
- Railway Starter = Free (500hrs/month)
- Netlify Free = Free (100GB bandwidth)
