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

---

## 5. API reference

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
