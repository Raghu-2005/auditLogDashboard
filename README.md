# Audit Log Dashboard

A dashboard for security engineers to bulk-upload, browse, filter, search,
sort, and investigate system audit logs. Built with React, Node.js,
Express, and MongoDB.

```
audit-log-dashboard/
  .gitignore  Root-level — keeps node_modules/, .env, and build output out of git
  server/     Express API + MongoDB (Mongoose)
  client/     React dashboard (Vite)
```

---

## 1. Prerequisites

- Node.js 18+
- A MongoDB connection string (Atlas free tier is the fastest path —
  see below if you don't have one yet)
- npm

## 2. Getting a MongoDB connection string (Atlas, free tier)

1. Sign up at https://www.mongodb.com/cloud/atlas/register
2. Create a free **M0** cluster (any provider/region).
3. **Database Access** → add a database user (username + password).
4. **Network Access** → add `0.0.0.0/0` (allow from anywhere). This is a
   pragmatic choice for a demo deployment, not a production recommendation
   — see "Technical Decisions" below.
5. **Connect → Drivers → Node.js** → copy the connection string and swap
   in your username/password.

## 3. Backend setup

```bash
cd server
cp .env.example .env
# edit .env and paste your MONGO_URI, set an API_KEY of your choice
npm install
npm run dev
```

The server starts on `http://localhost:5000`. Visit
`http://localhost:5000/api/health` — you should see `{"status":"ok"}` and
the console should print `MongoDB connected`.

### Loading test data

10,000 records is exactly what the bulk upload endpoint is built for.
A generator script is included:

```bash
cd server
node scripts/generateSampleLogs.js        # writes sample-logs.json (10,000 records)
node scripts/uploadSampleLogs.js          # POSTs it to /api/logs/bulk
```

(`uploadSampleLogs.js` reads `API_BASE_URL` and `API_KEY` from `.env` —
make sure the server is running first.)

## 4. Frontend setup

```bash
cd client
cp .env.example .env
# edit .env if your API isn't on localhost:5000
npm install
npm run dev
```

Visit `http://localhost:5173`.

## 5. Pushing to GitHub

Run these from the project root (the folder that contains this README,
`client/`, and `server/`).

```bash
cd audit-log-dashboard

# One-time setup, if this folder isn't a git repo yet
git init
git add .
git commit -m "Initial commit: audit log dashboard"

# Create a new empty repo on GitHub first (github.com -> New repository),
# do NOT initialize it with a README there, then:
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

Before you push, double check:
- The root `.gitignore` (see below) is in place **before** your first
  `git add .` — otherwise `node_modules/` and your real `.env` files get
  committed. If you already ran `git add .` before adding `.gitignore`,
  run `git rm -r --cached .` once, then `git add .` again to un-track
  what shouldn't be there.
- `.env` files are never in the repo — only `.env.example`. Open your
  repo on GitHub afterward and confirm you see `.env.example` but not
  `.env`.

## 6. Deployment

**Database:** MongoDB Atlas (already deployed by definition once you
create the cluster above).

**Backend (Render, free tier):**
1. Push this repo to GitHub.
2. New → Web Service on https://render.com, connect the repo, set root
   directory to `server`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables `MONGO_URI`, `API_KEY`, `PORT` (Render sets
   `PORT` itself, but the app reads `process.env.PORT` either way),
   `CLIENT_ORIGIN` (your deployed frontend URL, for CORS).

**Frontend (Vercel):**
1. New Project on https://vercel.com, import the repo, set root
   directory to `client`.
2. Framework preset: Vite. Build command: `npm run build`. Output:
   `dist`.
3. Add environment variable `VITE_API_BASE_URL` = your Render backend
   URL (e.g. `https://audit-log-api.onrender.com/api`).

Once both are live, put the two links in your submission along with the
GitHub repo URL.

---

## 7. Technical decisions

This section exists because the assignment explicitly asks for a note
on every technical decision — here's the reasoning, not just the code.

**Mongoose over the raw MongoDB driver.** Schema validation, enums, and
declarative indexes are worth the small abstraction cost for a project
where data integrity of audit records matters.

**`insertMany(docs, { ordered: false })` for bulk upload.** Unordered
inserts mean one malformed record in a 10,000-record batch doesn't abort
the other 9,999 — the batch continues and failures are collected and
returned in the response instead of thrown away.

**Request body limit raised to 10mb.** Express's default JSON body limit
(100kb) is far too small for a 10,000-record payload. Raised deliberately
rather than left to fail silently.

**Compound index `{ status: 1, timestamp: -1 }` plus single-field
indexes on `severity`, `region`, `timestamp`.** The dashboard's default
view is "unresolved logs, newest first" — that's the query the compound
index is built for. The single-field indexes back the other filter
dimensions. Without these, `find()` + `sort()` on 10k+ documents degrades
to a full collection scan once filters are combined.

**MongoDB text index for search** (`actor`, `action`, `resource`) instead
of `$regex`. A regex scan on unindexed string fields is O(n) per query;
`$text` uses the index. Trade-off: text search matches whole words/stems,
not substrings — acceptable for this use case, called out here so it's
not a silent limitation.

**Offset pagination (`page`/`limit` + `skip`/`limit`)** rather than
cursor/keyset pagination. Offset pagination is what a dashboard with
page numbers needs, and it's simple to reason about. The known trade-off:
`skip()` gets slower as the offset grows, because MongoDB still walks
past the skipped documents. At the 10k-record scale this assignment
specifies, that cost is negligible. At real production scale (millions
of logs), the next step would be keyset pagination keyed on
`(timestamp, _id)`. Noted here rather than pre-optimized for a scale
this project doesn't have.

**Whitelisted sort fields.** `sortBy` is checked against an explicit
allow-list before being passed to `.sort()`. Passing unvalidated user
input directly into a Mongo sort/query object is a minor but real
injection surface.

**Simple API-key middleware on write routes (`/bulk` upload).** The
spec doesn't require user authentication, so full auth (JWT, sessions)
would be over-scoped. But leaving the write endpoint completely open
felt wrong for a *security* audit tool, so a single shared API key
(sent as `x-api-key` header) gates writes. Read/browse routes stay
open since that's the dashboard's core function. Documented here as a
deliberate scope decision, not an oversight.

**`.lean()` on all read queries.** The dashboard only reads and displays
data — it never mutates a fetched Mongoose document — so skipping
Mongoose's document-wrapping overhead is a straightforward win.

**Server returns `{ data, total, page, totalPages }` from the list
endpoint.** Keeps the pagination-total logic in one place (the server)
instead of the frontend needing a second `count` request.

**Debounced search input (300ms) on the frontend.** Prevents firing a
request on every keystroke; only fires once typing pauses.

**Filters/sort/page synced to the URL query string.** A filtered,
sorted, paginated view is shareable and survives a refresh — small
detail, meaningfully better UX for an investigative tool.

**`0.0.0.0/0` MongoDB Atlas network access.** Called out explicitly:
this is the pragmatic choice for a demo/deployed take-home, not what
you'd do for a real production database (which would use a VPC
peering connection or a specific IP allowlist).

---

## 8. API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/logs/bulk` | Bulk insert logs (requires `x-api-key` header). Body: JSON array of log objects. |
| GET | `/api/logs` | List logs with filter/search/sort/pagination via query params |

### `GET /api/logs` query params

| Param | Example | Notes |
|---|---|---|
| `search` | `search=priya` | Full-text search across actor, action, resource |
| `severity` | `severity=HIGH` | Exact match |
| `status` | `status=Unresolved` | Exact match |
| `region` | `region=ap-south-1` | Exact match |
| `resourceType` | `resourceType=USER` | Exact match |
| `actor` | `actor=priya.nair@company.com` | Exact match |
| `dateFrom` / `dateTo` | `dateFrom=2025-06-01` | Filters on `timestamp` range |
| `sortBy` | `sortBy=timestamp` | Whitelisted: timestamp, severity, status, actor, region |
| `order` | `order=desc` | `asc` or `desc` |
| `page` | `page=2` | Default 1 |
| `limit` | `limit=25` | Default 25, max 100 |
