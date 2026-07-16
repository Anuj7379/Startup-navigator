```text
Admin: admin@startupnavigator.com / AdminPass123
User: founder@example.com / FounderPass123
```


# Startup Navigator

Startup Navigator is a MERN web application for startup founders. It helps users explore startup topics, read curated articles, save useful resources, ask an AI assistant startup questions, contact admins, and manage their profile. Admins get a professional dashboard with usage statistics, users, contact messages, and a separate content admin area for articles, resources, and categories.

## Live Stack

- Frontend: React 18, Vite, React Router, Tailwind CSS, TanStack React Query, Axios, React Hook Form, Zod, Lucide React
- Backend: Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, Helmet, Morgan, Express Validator, Express Rate Limit
- AI: Google Gemini API with internal MongoDB knowledge-base retrieval
- Email: Nodemailer SMTP for account verification OTP and user password reset
- Deployment: Frontend on Vercel or Netlify, backend on Render, database on MongoDB Atlas

## Architecture

```text
client/
  src/
    api/          Axios client and endpoint wrappers
    components/   Shared buttons, inputs, cards, tables, protected routes
    context/      Auth and theme providers
    layouts/      Main app shell and navigation
    pages/        Public pages, auth pages, user dashboard, admin dashboard

server/
  src/
    config/       MongoDB connection
    controllers/  Request handlers for auth, dashboard, content, contact, AI
    middleware/   Auth, role checks, validation, upload/error handling
    models/       Mongoose schemas
    routes/       REST API routes
    services/     Gemini AI service and SMTP email service
    seed/         Seed script for demo admin/user/content data
```

### Backend Flow

- Express exposes `/api/*` REST endpoints.
- MongoDB stores users, articles, resources, categories, bookmarks, search history, AI history, and contact messages.
- JWT authentication protects user/admin routes.
- Role middleware separates `user` and `admin` actions.
- New user registration requires email OTP verification before login.
- Forgot password is available only for verified `user` accounts, not admins.
- Admin analytics aggregate users, searches, AI usage, contacts, and content counts.

### Frontend Flow

- React Router handles page routing.
- React Query manages server state and cache invalidation.
- Axios uses `VITE_API_URL` as the API base URL.
- `ProtectedRoute`, `UserRoute`, and `AdminRoute` enforce route access.
- `/dashboard` is role-aware:
  - User: saved content, recent searches, AI usage
  - Admin: charts, usage stats, user table, contact inbox
- `/admin` is for content management only: articles, categories, and resources.

## AI Tools Used

### Google Gemini

The app uses Google Gemini through `@google/generative-ai`.

The AI endpoint:

1. Receives a user question from `/api/ai/ask`.
2. Searches published internal articles in MongoDB using text search.
3. Builds a short internal context from the most relevant articles.
4. Sends the system prompt, retrieved context, and user question to Gemini.
5. Saves the answer, sources, model name, and latency in `AIHistory`.
6. Falls back to a local structured RAG-style answer if Gemini is unavailable or `GEMINI_API_KEY` is missing.

### AI Prompt Used

System prompt used by the backend:

```text
You are Startup Navigator AI. Always answer professionally. Prefer information retrieved from the internal startup knowledge base. If relevant context is unavailable, answer using your general startup knowledge. Organize answers using headings, bullet points, and actionable guidance.
```

Prompt format sent to Gemini:

```text
{systemPrompt}

Internal startup knowledge base context:
{retrieved article excerpts and content}

User question:
{user question}
```

Example user prompts:

```text
How should I register my startup?
What funding options are available for an early-stage founder?
Create a compliance checklist for a new SaaS company.
How can I improve my pitch deck before fundraising?
```

### AI-Assisted Development

Codex/OpenAI was used during development to help implement features, refactor UI flows, debug deployment configuration, and document the project. The production AI feature inside the app uses Google Gemini.

## Main Features

- User registration with email OTP confirmation
- Login/logout with JWT
- User-only forgot password and reset password flow
- Admin account protected from public password reset
- Topic/article browsing
- Resource browsing and bookmarking
- AI startup assistant with internal knowledge retrieval
- User dashboard
- Admin dashboard with charts, usage stats, user information, and contact inbox
- Admin content management for articles, categories, and resources
- Contact form for user accounts, visible to admins
- Dark mode

## Local Setup

Install dependencies:

```bash
npm install
npm run install:all
```

Create env files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Seed database:

```bash
npm run seed
```

Run locally:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:5000/api/health
```

Seed accounts:

```text
Admin: admin@startupnavigator.com / AdminPass123
User: founder@example.com / FounderPass123
```

## Environment Variables

### Server

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/startup-navigator?retryWrites=true&w=majority
DNS_SERVERS=8.8.8.8,1.1.1.1
MONGO_SERVER_SELECTION_TIMEOUT_MS=10000
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your-google-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
EMAIL_FROM=Startup Navigator <no-reply@startupnavigator.com>
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

### Client

```env
VITE_API_URL=http://localhost:5000/api
```

In development, if SMTP is missing or invalid, OTP/reset emails use a development fallback and return the code/link for testing. In production, real SMTP credentials are required.

## API Summary

Auth:

- `POST /api/auth/register`
- `POST /api/auth/verify-email`
- `POST /api/auth/resend-verification`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `PATCH /api/auth/reset-password/:token`
- `GET /api/auth/me`
- `PATCH /api/auth/profile`

Content:

- `GET /api/articles`
- `GET /api/articles/:slug`
- `POST /api/articles` admin
- `PATCH /api/articles/:id` admin
- `DELETE /api/articles/:id` admin
- `GET /api/categories`
- `POST /api/categories` admin
- `PATCH /api/categories/:id` admin
- `DELETE /api/categories/:id` admin
- `GET /api/resources`
- `POST /api/resources` admin
- `PATCH /api/resources/:id` admin
- `DELETE /api/resources/:id` admin

User features:

- `GET /api/bookmarks`
- `POST /api/bookmarks/toggle`
- `POST /api/contact`
- `POST /api/ai/ask`
- `GET /api/ai/history`
- `GET /api/dashboard/me`

Admin:

- `GET /api/dashboard/admin`
- `GET /api/users`
- `DELETE /api/users/:id`
- `GET /api/contact`
- `PATCH /api/contact/:id/status`
- `GET /api/search-history`

## Deployment Process

This is a monorepo. Deploy the same GitHub repository twice:

```text
client/ -> Vercel or Netlify
server/ -> Render
```

### 1. MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Add network access for Render.
4. Copy the MongoDB connection string.
5. Set it as `MONGO_URI` on Render.

### 2. Backend on Render

Create a Render Web Service from the GitHub repo.

Settings:

```text
Root Directory: server
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
```

Render environment variables:

```env
NODE_ENV=production
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend-domain
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
EMAIL_FROM=Startup Navigator <your_email@example.com>
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

After deploy, test:

```text
https://your-render-service.onrender.com/api/health
```

### 3. Frontend on Vercel

Settings:

```text
Root Directory: client
Framework Preset: Vite
Install Command: npm install
Build Command: npm run build
Output Directory: dist
```

Vercel environment variable:

```env
VITE_API_URL=https://your-render-service.onrender.com/api
```

The project includes `client/vercel.json` for React Router rewrites:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 4. Frontend on Netlify

Alternative Netlify settings:

```text
Base directory: client
Build command: npm run build
Publish directory: client/dist
```

Netlify environment variable:

```env
VITE_API_URL=https://your-render-service.onrender.com/api
```

For React Router on Netlify, add `client/public/_redirects`:

```text
/* /index.html 200
```

### 5. Final Production Steps

1. Deploy backend on Render.
2. Deploy frontend on Vercel or Netlify.
3. Copy the frontend URL.
4. Set Render `CLIENT_URL` to the exact frontend URL.
5. Redeploy/restart Render.
6. Seed production once:

```bash
npm run seed --prefix server
```

7. Login with the seeded admin account and change credentials after deployment.

## Production Notes

- Never commit `.env` files.
- Keep `GEMINI_API_KEY` server-side only.
- Keep SMTP credentials server-side only.
- Rotate `JWT_SECRET` before production.
- Make sure frontend `VITE_API_URL` ends with `/api`.
- Make sure backend `CLIENT_URL` exactly matches the deployed frontend origin.
- If using Gmail SMTP, use an App Password, not the normal Gmail password.
- If MongoDB Atlas SRV DNS fails locally, set `DNS_SERVERS=8.8.8.8,1.1.1.1` or use a non-SRV MongoDB URI.

