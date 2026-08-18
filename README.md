# 🧠 NoteAI — AI-Powered Notes Management System

A production-ready, full-stack MERN application with AI superpowers. Built with MongoDB, Express, React, and Node.js.

---

## ✨ Features

- **JWT Authentication** — Signup, login, logout with bcrypt hashing
- **Rich Text Editor** — TipTap-based editor with full formatting
- **Auto-Save** — Notes save automatically with debounce (no save button)
- **Folders & Tags** — Organize notes with folders and multi-tag filtering
- **Full-Text Search** — Debounced search across title, content, tags
- **Dashboard** — Charts for notes over time, top tags, recent activity
- **File Uploads** — Attach images/files via Cloudinary
- **Shared Notes** — Public share links with unique tokens
- **Dark/Light Mode** — System preference or manual toggle
- **Real-time** — Socket.io for live updates

### 🤖 AI Features (9 total)
| Feature | Description |
|---|---|
| Summarize | Bullet-point summary of note content |
| Generate Title | Smart title from note content |
| Auto Tags | Suggest relevant tags automatically |
| Action Items | Extract tasks and to-dos |
| LinkedIn Post | Convert note to professional LinkedIn post |
| Improve Writing | Fix grammar and clarity |
| Explain Simply | ELI5 explanation |
| Flashcards | Generate Q&A study cards |
| Chat with Note | Context-aware Q&A chatbot |

---

## 📦 Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, OpenAI SDK, Cloudinary, Socket.io, Multer

**Frontend:** React 18, Vite, Tailwind CSS, Zustand, TipTap, Recharts, Framer Motion, React Router v6, Axios

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- OpenAI API key
- Cloudinary account (for file uploads)

---

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure Environment Variables

**Backend:**
```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/notes-ai-app
JWT_SECRET=your_super_secret_key_here
OPENAI_API_KEY=sk-your-key-here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FRONTEND_URL=http://localhost:5173
```

---

### 3. Run the App

**Development (run both in separate terminals):**

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

The app will be available at: **http://localhost:5173**

API server runs at: **http://localhost:5000**

---

## 📁 Project Structure

```
notes-ai-app/
├── backend/
│   ├── controllers/          # Route handlers
│   │   ├── auth.controller.js
│   │   ├── note.controller.js
│   │   ├── folder.controller.js
│   │   ├── ai.controller.js
│   │   ├── dashboard.controller.js
│   │   └── upload.controller.js
│   ├── models/               # Mongoose schemas
│   │   ├── User.model.js
│   │   ├── Note.model.js
│   │   └── Folder.model.js
│   ├── routes/               # Express routers
│   │   ├── auth.routes.js
│   │   ├── note.routes.js
│   │   ├── folder.routes.js
│   │   ├── ai.routes.js
│   │   ├── upload.routes.js
│   │   └── dashboard.routes.js
│   ├── middleware/            # Express middleware
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── validation.middleware.js
│   ├── services/
│   │   └── ai.service.js     # OpenAI integration & prompts
│   ├── server.js             # Entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/        # AppLayout, Sidebar, TopBar
    │   │   ├── notes/         # NoteCard, NoteListItem, RichEditor
    │   │   └── ai/            # AIPanel
    │   ├── pages/             # LoginPage, SignupPage, NotesPage, etc.
    │   ├── store/             # Zustand stores
    │   │   ├── authStore.js
    │   │   └── notesStore.js
    │   ├── hooks/             # useDebounce, useAutoSave
    │   ├── services/
    │   │   └── api.js         # Axios API client
    │   ├── styles/
    │   │   └── globals.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🔌 API Reference

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/preferences` | Update theme/preferences |

### Notes
| Method | Route | Description |
|---|---|---|
| GET | `/api/notes` | Get notes (search, filter, paginate) |
| POST | `/api/notes` | Create note |
| GET | `/api/notes/:id` | Get single note |
| PUT | `/api/notes/:id` | Update note (auto-save) |
| DELETE | `/api/notes/:id` | Delete note |
| POST | `/api/notes/:id/share` | Toggle share link |
| GET | `/api/notes/shared/:token` | Get shared note (public) |
| GET | `/api/notes/tags/all` | Get all user tags with counts |

### Folders
| Method | Route | Description |
|---|---|---|
| GET | `/api/folders` | Get all folders |
| POST | `/api/folders` | Create folder |
| PUT | `/api/folders/:id` | Update folder |
| DELETE | `/api/folders/:id` | Delete folder (moves notes to root) |

### AI
| Method | Route | Description |
|---|---|---|
| POST | `/api/ai/summarize/:noteId` | Summarize note |
| POST | `/api/ai/generate-title/:noteId` | Generate title |
| POST | `/api/ai/generate-tags/:noteId` | Auto-generate tags |
| POST | `/api/ai/action-items/:noteId` | Extract action items |
| POST | `/api/ai/linkedin/:noteId` | Convert to LinkedIn post |
| POST | `/api/ai/improve/:noteId` | Improve writing |
| POST | `/api/ai/explain/:noteId` | Explain simply |
| POST | `/api/ai/flashcards/:noteId` | Generate flashcards |
| POST | `/api/ai/chat/:noteId` | Chat with note |

### Dashboard & Upload
| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Dashboard statistics |
| POST | `/api/upload/note/:noteId` | Upload file attachment |
| DELETE | `/api/upload/note/:noteId/attachment/:publicId` | Delete attachment |

---

## 🌍 Deployment

### Backend (Railway / Render / Heroku)
1. Push backend to a Git repo
2. Set all environment variables in your hosting provider's dashboard
3. Start command: `node server.js`

### Frontend (Vercel / Netlify)
1. Push frontend to Git repo
2. Set `VITE_API_URL` if not using proxy
3. Build command: `npm run build`
4. Output directory: `dist`
5. Update `vite.config.js` proxy target to point to your deployed backend

### MongoDB Atlas (Production)
1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Whitelist your server IP
3. Get connection string and set as `MONGODB_URI`

---

## 🔐 Security Features

- JWT tokens with expiry
- bcrypt password hashing (salt rounds: 12)
- Rate limiting (global + AI-specific)
- MongoDB injection sanitization
- Helmet.js HTTP security headers
- Input validation with express-validator
- CORS restricted to frontend URL

---

## 📝 License

MIT — Use freely for personal and commercial projects.
