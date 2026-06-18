# 🌐 Smart Chat - Decoupled Deployment Guide

This guide details how to structure, build, and deploy the **FastAPI Backend** and **React Frontend** as two completely separate, decoupled services in production.

---

## 📁 Decoupled Folder Structure

The project is already architected to separate your client and server logic, allowing them to be hosted on different providers or separate servers:

```
AI-Powered Futuristic Messaging/
├── backend/                  <--- SERVER SERVICE (Deploys to Render, Heroku, or Railway)
│   ├── main.py
│   ├── auth.py
│   ├── database.py
│   ├── models.py
│   ├── requirements.txt      # Server dependency registry
│   └── smart_chat.db         # SQLite file (Recreated dynamically on boot)
│
├── src/                      <--- CLIENT SERVICE (Deploys to Vercel, Netlify, or Amplify)
├── public/
├── index.html
├── package.json              # Client dependency registry
└── vite.config.ts            # Client build configurations
```

---

## 🐍 1. Deploying the Backend (FastAPI + Python)

You can host the Python backend on platforms like **Render** (Free Web Services), **Railway**, or **Heroku**.

### Render Deployment Steps
1. Log in to [Render](https://render.com/) and click **New > Web Service**.
2. Connect your GitHub repository.
3. Configure the service:
   * **Name**: `smart-chat-backend`
   * **Environment**: `Python`
   * **Root Directory**: `backend` *(This tells Render to look only inside the /backend directory)*
   * **Build Command**: `pip install -r requirements.txt`
   * **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Click **Advanced** and add the following **Environment Variables**:
   * `SECRET_KEY`: A random, secure string for JWT generation (e.g., `my_secure_quantum_key_123`).
   * `GEMINI_API_KEY`: *(Optional)* Your Google Gemini API Key for AI chat summarization.
   * `DATABASE_URL`: *(Optional)* If you wish to use a managed PostgreSQL database, paste the connection string here (e.g. `postgresql://user:pass@host/db`). If left blank, the backend automatically falls back to a local SQLite database (`smart_chat.db`).

### 💾 Persisting the SQLite Database (If not using PostgreSQL)
If you do not connect a PostgreSQL database, the SQLite file `smart_chat.db` will reset every time Render restarts the server. To persist the SQLite database:
1. In Render, go to your Web Service dashboard, click **Disk**, and click **Add Disk**.
2. Configure the disk:
   * **Mount Path**: `/data`
   * **Size**: `1 GiB`
3. Add a new **Environment Variable** to your Web Service:
   * `SQLITE_DB_PATH`: `/data/smart_chat.db`
4. The database engine will now write to the persistent disk, preventing data loss on restarts.

---

## ⚛️ 2. Deploying the Frontend (React + Vite + TS)

You can host the frontend on static hosting services like **Vercel**, **Netlify**, or **Cloudflare Pages**.

### Vercel Deployment Steps
1. Log in to [Vercel](https://vercel.com/) and click **Add New > Project**.
2. Connect your GitHub repository.
3. Configure the project:
   * **Framework Preset**: `Vite`
   * **Root Directory**: `./` *(Leave as root directory, where package.json is located)*
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Expand **Environment Variables** and add the following variables pointing to your deployed backend URL:
   * `VITE_API_URL`: `https://your-backend-url.onrender.com/api` *(Make sure to add /api at the end)*
   * `VITE_WS_URL`: `wss://your-backend-url.onrender.com` *(Use wss:// for secure WebSockets in production)*
5. Click **Deploy**!

---

## 🔗 How They Connect
* **HTTP APIs**: The React frontend uses `import.meta.env.VITE_API_URL` to route all auth, profile, and message creation requests to your deployed FastAPI web service.
* **WebSocket Streams**: The frontend establishes a secure connection to the backend using `VITE_WS_URL` to receive live updates (typing status, incoming messages, and active user presences) instantaneously.