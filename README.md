# 🌌 Smart Chat - AI-Powered Futuristic Messaging

<div align="center">

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)
![WebSockets](https://img.shields.io/badge/WebSockets-010101?style=for-the-badge&logo=socket.io&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)

</div>

---

**Smart Chat** is a real-time messaging application designed like WhatsApp Web but augmented with next-generation capabilities, including client-side **End-to-End Encryption (E2EE)**, **ephemeral disappearing messages**, **Instagram-style online search discovery**, and an **AI-powered Voice Assistant** executing local database queries, summaries, and speech synthesis.

---

## 🌟 Key Features

### 1. 🔑 Instagram-Style Authentication
* **No Phone Numbers Required**: Users sign up and sign in using a secure email-and-username combination.
* **JWT Security**: Secures all REST endpoints and validates real-time WebSocket connection handshakes.

### 2. 🔍 Online User Discovery
* **Active Directory Search**: Search for any registered contact online by entering their email address or username directly.
* **Instant Conversational Setup**: Click on found users under "Discover Users Online" to instantly initiate direct 1-to-1 message panels.

### 3. 🛡️ Client-Side End-to-End Encryption (E2EE)
* **Zero-Knowledge Backend**: Message contents are encrypted using **AES-GCM (256-bit)** within the browser before transmission.
* **Passcode Locking**: Chats can be locked with a custom passcode. Messages remain masked with a lock icon until the user inputs the matching passcode.
* **PBKDF2 Derivation**: High-entropy keys are derived locally using PBKDF2 with 100,000 iterations and a random salt.

### 4. 🔥 Ephemeral (Disappearing) Messages
* **Custom Lifetime Durations**: Choose a TTL (Time-To-Live) of 10s, 1m, 1h, or 1d.
* **Ticking Countdown Visuals**: Renders a live, ticking flame timer showing the remaining lifetime (e.g. `🔥 expires 8s`) starting when the recipient views the message.
* **Automated Cleanup Daemon**: A background task on the FastAPI backend sweeps the database every 2 seconds to permanently delete expired messages.

### 5. 🎙️ AI Voice Agent & NLU Intent Classifier
* **Speech-to-Text & Vocal Synthesis**: Real-time microphone listening and vocal readout using browser Speech APIs.
* **NLU Command Executor**: A backend intent classification module maps spoken commands to SQLite queries and yields audio-guided feedback.
* **Generative Summaries**: Generates conversational summaries of chat transcripts using Google Gemini API (`gemini-1.5-flash`), with a local heuristic NLP engine fallback.

---

## 🛠️ Tech Stack & Dependencies

### Frontend (`/src`)
* **Core**: React v18, TypeScript, Vite
* **Styling**: Tailwind CSS, Lucide Icons, Shadcn UI Components
* **Networking**: WebSockets, Native Web Crypto API, Web Speech API

### Backend (`/backend`)
* **Framework**: FastAPI (Python 3.10+)
* **Server**: Uvicorn (real-time ASGI)
* **ORM & Database**: SQLAlchemy (SQLite backend)
* **Crypto**: Native `bcrypt` library (optimized directly for Python 3.10+ to avoid passlib deprecation issues)

---

## 📂 Project Structure

```
AI-Powered Futuristic Messaging/
├── backend/
│   ├── ai_agent.py          # Intent parser & Gemini/Local summarizer
│   ├── auth.py              # Direct Bcrypt hashing & JWT utilities
│   ├── database.py          # SQLite connection and session engines
│   ├── main.py              # FastAPI endpoints, WebSocket routes & lifespans
│   ├── models.py            # SQLAlchemy Database schemas
│   ├── schemas.py           # Pydantic request/response models
│   ├── smart_chat.db        # Persisted SQLite database file
│   └── requirements.txt     # Python backend dependencies
├── src/
│   ├── components/
│   │   ├── AuthPage.tsx     # Sign-up & Login panel
│   │   ├── Sidebar.tsx      # Chat list, settings, and User search
│   │   ├── ChatInterface.tsx# Styled chat room, E2EE, and layout
│   │   └── VoiceAgent.tsx   # Mic controller and TTS vocal engine
│   ├── lib/
│   │   ├── api.ts           # Axios-like Fetch services & WebSocket client
│   │   └── encryption.ts    # Web Crypto AES-GCM 256-bit E2EE
│   ├── App.tsx              # Main routing and session gatekeeper
│   └── main.tsx             # React DOM bootstrapper
├── start.bat                # Windows Launcher (launches both servers)
└── README.md                # Developer documentation
```

---

## 🚀 Installation & Local Setup

### Prerequisites
* **Node.js** (version 18 or higher)
* **Python** (version 3.10 or higher)

### Step-by-Step Installation

1. **Clone the repository and open the project directory:**
   ```bash
   cd AI-Powered-Futuristic-Messaging
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Install Python backend dependencies:**
   ```bash
   cd backend
   # Create a virtual environment
   python -m venv venv
   # Activate virtual environment (Windows)
   venv\Scripts\activate
   # Install requirements
   pip install -r requirements.txt
   cd ..
   ```

---

## 💻 Running the Application

To launch the frontend React dev server and the backend FastAPI server concurrently, use our unified launcher script:

### Windows
Double-click [start.bat](file:///e:/Projects/AI-Powered%20Futuristic%20Messaging/start.bat) or run the following in PowerShell/CMD:
```powershell
.\start.bat
```

### macOS / Linux
Run the shell script:
```bash
chmod +x start.sh
./start.sh
```

Once running:
* **Frontend Web Application**: Available at [http://localhost:8080/](http://localhost:8080/)
* **Backend API Server**: Listening at [http://localhost:8001/](http://localhost:8001/) (API documentation at `http://localhost:8001/docs`)

---

## 🎙️ Supported Voice Commands

Activate the mic icon on the bottom right of the chat screen and try saying:

| Spoken Command | Action Performed |
| :--- | :--- |
| *"Read last 5 messages from Bob"* | Decrypts, formats, and reads Bob's last 5 messages aloud. |
| *"Read unread messages"* | Searches and vocalizes all incoming unread chats. |
| *"Send message to Bob: project is done"* | Instantly dispatches a text message to Bob's chat. |
| *"Summarize chat with Alice"* | Uses Gemini/Local NLP to speak a recap of the Alice chat history. |
| *"Schedule a meeting"* | Pops open the OptiMeet Scheduler panel. |
| *"Translate hello to Spanish"* | Launches the translation card with the Spanish result. |
| *"Generate image of a neon cat"* | Generates a futuristic AI image attachment. |

---

## 🔧 Troubleshooting & Known Fixes

### 1. `ValueError: password cannot be longer than 72 bytes` (Uvicorn Crash)
* **Cause**: Older `passlib` contexts have compatibility bugs with modern `bcrypt` versions (v5.0.0+) on Python 3.10+ environments.
* **Fix**: The backend has been patched to bypass `passlib` entirely and run password checks and key derivation using the native `bcrypt` package directly.

### 2. WebSocket Connection Rejection (403 Forbidden)
* **Cause**: A browser tab has a legacy authentication token stored in `localStorage` from a previous database instance.
* **Fix**: Click **Logout** from the three-dot menu in the sidebar header to clear local state, then register a fresh account.