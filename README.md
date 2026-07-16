# Startup Navigator

Startup Navigator is a production-ready MERN + Gemini assessment project for entrepreneurs. It helps founders explore company registration, funding, legal compliance, hiring, branding, marketing, taxation, fundraising, AI tools, and business growth through topic articles, resources, AI search, user history, and a simple dashboard.

## Tech Stack

- Frontend: React 18, Vite, React Router DOM, Tailwind CSS, Framer Motion, TanStack React Query, Axios, React Hook Form, Zod, Lucide React
- Backend: Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, Multer, Helmet, Morgan, Express Validator, Express Rate Limit
- AI: Google Gemini API with MongoDB article retrieval
- Deployment: Vercel for `client`, Render for `server`, MongoDB Atlas for database

## Folder Structure

```text
client/
  src/
    api/          Axios client and endpoint wrappers
    components/   Reusable UI, forms, tables, route guards
    context/      Auth and dark-mode providers
    hooks/        Debounced search utilities
    layouts/      Responsive application shell
    pages/        Home, Explore Topics, AI Search, Resources, About, Contact, dashboards, auth
server/
  src/
    config/       Database configuration
    constants/    Seed startup topics and resources
    controllers/  Request handlers
    middleware/   Auth, validation, uploads, error handling
    models/       Mongoose schemas
    routes/       REST API routes
    services/     Gemini/RAG service
    seed/         Database seeding
```

## Installation

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run seed
npm run dev
```

Seed accounts:

- Admin: `admin@startupnavigator.com` / `AdminPass123`
- User: `founder@example.com` / `FounderPass123`

## Environment Variables

Server:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/startup-navigator
DNS_SERVERS=8.8.8.8,1.1.1.1
MONGO_SERVER_SELECTION_TIMEOUT_MS=10000
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your-google-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200
```

Client:

```env
VITE_API_URL=http://localhost:5000/api
```

If `GEMINI_API_KEY` is missing, the AI endpoint still returns a structured local RAG fallback using retrieved internal articles.

### MongoDB Atlas DNS Troubleshooting

Atlas `mongodb+srv://` URIs require a DNS SRV lookup. If local startup fails with `querySrv ECONNREFUSED`, add `DNS_SERVERS=8.8.8.8,1.1.1.1` to `server/.env` and restart. If your network blocks public DNS, use the non-SRV `mongodb://` connection string from Atlas instead.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/profile`
- `GET /api/articles`
- `GET /api/articles/:slug`
- `POST /api/articles` admin
- `PATCH /api/articles/:id` admin
- `DELETE /api/articles/:id` admin
- `GET /api/categories`
- `POST /api/categories` admin
- `GET /api/resources`
- `POST /api/resources` admin
- `PATCH /api/resources/:id` admin
- `DELETE /api/resources/:id` admin
- `GET /api/bookmarks`
- `POST /api/bookmarks/toggle`
- `POST /api/ai/ask`
- `GET /api/ai/history`
- `GET /api/dashboard/me`
- `GET /api/dashboard/admin` admin
- `GET /api/users` admin
- `DELETE /api/users/:id` admin
- `GET /api/search-history`

## Architecture

The backend follows MVC with a service layer for AI. Search endpoints use MongoDB text indexes and persist search analytics. The AI service retrieves relevant published articles, formats context, sends the system prompt plus user question to Gemini, and stores the final conversation in `AIHistory`.

The frontend uses route-level pages, React Query for server state, persistent JWT auth, role-based route protection, reusable table/form/card primitives, dark mode, responsive layouts, skeleton states, empty states, and toast feedback.

## Deployment

Backend on Render:

1. Create a Render Web Service from this repository.
2. Set root directory to `server`.
3. Build command: `npm install`.
4. Start command: `npm start`.
5. Add environment variables from `server/.env.example`.

Frontend on Vercel:

1. Import the repository.
2. Set root directory to `client`.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Set `VITE_API_URL` to your Render API URL plus `/api`.

MongoDB Atlas:

1. Create a cluster and database user.
2. Allow Render IP access or configure network access appropriately.
3. Put the Atlas connection string in `MONGO_URI`.
4. Run `npm run seed --prefix server` once from a trusted environment.

## Production Notes

- Rotate `JWT_SECRET` before submission/deployment.
- Keep `GEMINI_API_KEY` server-side only.
- Configure CORS with the exact Vercel domain through `CLIENT_URL`.
- Add email delivery before enabling end-user password resets.
- For high traffic, add query caching and dedicated analytics aggregation.
