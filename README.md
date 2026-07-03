# 📝 Smart Task Manager (MERN-style: MongoDB + Express + Node, plain JS frontend)

A full-stack task manager with **login/register (JWT auth)**, **CRUD tasks**,
and **cloud storage via MongoDB**. The frontend is plain HTML/CSS/JS (no React
build step needed), so it's easy to run even if you're new to the MERN stack.

---

## 📁 Project Structure

```
task-manager/
├── backend/
│   ├── models/          # User.js, Task.js (MongoDB schemas)
│   ├── routes/          # auth.js, tasks.js (API endpoints)
│   ├── middleware/       # auth.js (JWT check)
│   ├── server.js         # Express app entry point
│   ├── package.json
│   ├── .env               👈 PASTE YOUR MONGODB URI & SECRET HERE
│   └── .env.example
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js
```

---

## ✅ Step 1 — Get a MongoDB connection string

**Easiest option: MongoDB Atlas (free cloud database)**
1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a free cluster (choose the "M0 Free" tier).
3. Click **Database Access** → add a new database user (username + password).
4. Click **Network Access** → add IP address → allow access from anywhere (0.0.0.0/0) for testing.
5. Click **Connect** → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `username` and `password` with your real database user credentials,
   and add a database name before the `?`, e.g. `.../taskmanager?retryWrites=true...`

**Alternative: local MongoDB** — if you have MongoDB installed on your computer, use:
```
mongodb://127.0.0.1:27017/taskmanager
```

---

## ✅ Step 2 — Paste your credentials into `.env`

Open **`backend/.env`** and paste your values:

```
MONGO_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/taskmanager
JWT_SECRET=anyRandomLongTextYouWant123!
PORT=5000
```

That's the **only file you need to edit**. Everything else already works.

---

## ✅ Step 3 — Install dependencies & run

Open a terminal in the `backend` folder:

```bash
cd task-manager/backend
npm install
npm start
```

You should see:
```
✅ Connected to MongoDB
✅ Server running at http://localhost:5000
```

Now open your browser at **http://localhost:5000** — the frontend is served
automatically by the same server (no separate frontend server needed).

> If port 5000 is already used on your machine, just change `PORT` in `.env`.

---

## ✅ Step 4 — Use the app

1. Click **Register**, create an account (name, email, password).
2. You're logged in automatically. Add tasks with title, description,
   category (work/personal/other), priority, and a due date.
3. Check the checkbox to mark a task complete, use 🗑️ to delete it.
4. Use the **All / Active / Completed** filters at the top of the task list.
5. Log out and log back in from any device — your tasks are stored in
   MongoDB, so they sync everywhere.

---

## 🔌 API Reference (if you want to extend it)

All task routes require header: `Authorization: Bearer <token>`

| Method | Route              | Description              |
|--------|---------------------|---------------------------|
| POST   | /api/auth/register  | Create account            |
| POST   | /api/auth/login     | Log in, get JWT token     |
| GET    | /api/tasks          | Get all your tasks        |
| POST   | /api/tasks          | Create a task              |
| PUT    | /api/tasks/:id      | Update a task (any field) |
| DELETE | /api/tasks/:id      | Delete a task              |

---

## 🚀 Deployment tips

- **Backend**: deploy free on [Render](https://render.com) or
  [Railway](https://railway.app). Add `MONGO_URI` and `JWT_SECRET` as
  environment variables in their dashboard (don't upload your real `.env` file
  to GitHub — it's already excluded via `.gitignore`).
- **Database**: MongoDB Atlas free tier works fine for small projects.
- Because the frontend is served directly by Express (`server.js`), a single
  deployment handles both frontend and backend — no separate hosting needed.

---

## 🛠️ Troubleshooting

- **"MONGO_URI is missing"** → you haven't pasted your connection string into `backend/.env`.
- **"MongoDB connection failed"** → double check your username/password in the
  connection string, and that your IP is allowed in Atlas → Network Access.
- **"Could not reach the server"** (in the browser) → make sure `npm start`
  is running in a terminal and there are no errors.
- **Port already in use** → change `PORT` in `.env` to something else, e.g. `5050`.
