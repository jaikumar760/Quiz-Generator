# Quizerrr — AI-powered Quiz Generator 🔧🧠

An open-source web app for generating high-quality educational quizzes using Google Gemini (GenAI). The project includes a Node/Express backend that calls Google GenAI to generate questions, stores quizzes and user history in MongoDB, and a React + Vite frontend for creating quizzes, taking them, and viewing history.

---

## ⚙️ Features

- Generate Multiple Choice (MCQ), True/False, Fill-in-the-Blank, and Short Answer questions via an LLM-driven prompt system.
- Persist generated questions and user quiz sessions in MongoDB.
- Authentication (signup / login) and protected generation endpoints (access token in httpOnly cookies).
- Frontend with token refresh handling and local caching of attempts.

---

## 📁 Project Structure

- `backend/` — Express API, controllers, prompts, and database models
- `frontend/` — React + Vite app (TypeScript)

---

## 🚀 Quickstart

Prerequisites:
- Node.js (16+ recommended)
- npm or yarn
- MongoDB instance (local or hosted)
- Google GenAI (Gemini) API key

1) Clone the repo

```bash
git clone https://github.com/your-repo/quizerrr.git
cd Quiz-Generator
```

2) Backend

```bash
cd backend
npm install
# create a .env file (see below)
npm start
```

3) Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the frontend at the Vite dev URL (usually `http://localhost:5173`).

---

## 🔐 Environment variables (backend)

Create a `.env` file in `backend/` with the following variables:

```
MONGO_URI=mongodb+srv://...      # MongoDB connection string
GEMINI_API_KEY=your_gemini_key   # Google GenAI / Gemini API Key
JWT_ACCESS_TOKEN_SECRET=secret   # access token secret
JWT_REFRESH_TOKEN_SECRET=secret2 # refresh token secret
PORT=5000                        # (optional)
MODEL_NAME=gemini-2.5-flash      # (optional, defaults to gemini-2.5-flash)
NODE_ENV=development             # (optional)
```

Notes:
- `GEMINI_API_KEY` is required for generation endpoints to work.
- The app uses httpOnly cookies for access/refresh tokens, so the frontend and backend should share top-level domain or be configured for cross-origin cookies during local testing.

---

## 📡 API Endpoints (Overview)

Base URL: `http://localhost:5000` (or the value of `PORT`)

Auth:
- `POST /auth/signup` — register a new user
- `POST /auth/login` — login (sets httpOnly tokens)
- `GET /auth/refresh-token` — refresh access token
- `GET /auth/profile` — get user profile (protected)
- `POST /auth/logout` — logout (clears tokens)
- `POST /auth/changePassword` — change password (protected)

Generation (Protected — require access token cookie):
- `POST /generator/mcq` — generate multiple choice questions
- `POST /generator/tf` — generate true/false questions
- `POST /generator/fitb` — generate fill-in-the-blank questions
- `POST /generator/sa` — generate short answer questions

Quiz flow / history:
- `GET /getHistory` — get user quiz sessions (protected)
- `POST /submitScore` — submit quiz score and answers

Example generation request (MCQ):

```json
POST /generator/mcq
Content-Type: application/json
{
  "message": "Topic: Newton's laws, difficulty: medium",
  "numQuestions": 10
}
```

The response will include `generationId`, `topic`, `totalQuestion`, and an array of `questions`.

---

## 🧩 Frontend configuration

The frontend reads `VITE_API_BASE_URL` from Vite env when present. If not set, it defaults to `https://quizerrr-backend.onrender.com`.

To run locally pointing to your local backend:

```
# from frontend/
VITE_API_BASE_URL=http://localhost:5000 npm run dev
```

---

## 🧪 Development and Logging

- The backend logs request URLs and some generation details to the console.
- LLM responses and parsing errors are handled and partially logged by `backend/controllers/loggers.js`.

---

## 🛠️ Notes & Known Limitations

- The coding-generation endpoint is present but commented out in the router (see `backend/routes/questionGenRouter.js`).
- The app relies on the GenAI output being valid JSON; some defensive parsing is implemented in `gemini_api_call.js` but occasional failures may occur.

---

## 💡 Contributing

Contributions welcome! Please open an issue or send a PR. If adding features that change the LLM prompts or JSON format, update the prompt specs in `backend/prompts/prompt.js` and adjust parsing logic accordingly.

---
