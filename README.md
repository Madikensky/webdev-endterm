# Site Tracker

A web app for tracking construction sites and the problems found on them. Anyone can browse sites and read their issues. Registered users add their own sites, report issues on any site, and follow progress on a dashboard.

Final version of the midterm Site-Tracker API, extended with authentication, three related models, a React frontend and a full API/Postman suite.

## Features

- **Guests:** browse and search public sites, read issues, sign up / log in.
- **Users:** create, edit and delete their own sites; report issues on any site; change issue status; dashboard with stats; "My sites" and "My issues" views; profile and password management; account deletion.
- **Permissions:** only a site's owner (or an admin) edits or deletes the site; an issue can be changed by its author, the site's owner or an admin.
- **Lists:** search, filtering, sorting and pagination through query parameters, kept in the URL so a reload restores the same view.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 7, Vite, served by nginx |
| Backend | Node.js 20, Express 5, zod (validation) |
| Database | PostgreSQL 16 with Prisma ORM and migrations |
| Auth | bcrypt password hashes, JWT in an httpOnly cookie |
| Infra | Docker and Docker Compose |

## Run with Docker

Requires Docker with Compose.

```bash
cp .env.example .env
# edit .env: set a strong DB_PASSWORD and a long random JWT_SECRET, e.g.
#   openssl rand -hex 32
docker compose up --build
```

- App: http://localhost:8080 (`FRONTEND_PORT`)
- API: http://localhost:3000 (`PORT`)

The backend applies the database migrations on every start. Data lives in the `pgdata` volume; `docker compose down -v` wipes it.

### Environment variables

| Variable | Description |
|---|---|
| `PORT` | Backend port (inside the network and published on the host) |
| `FRONTEND_PORT` | Host port for the web app (default `8080`) |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` | PostgreSQL settings; the backend builds `DATABASE_URL` from them |
| `JWT_SECRET` | Secret used to sign login tokens. Required; the stack refuses to start without it |

`.env` is git-ignored. Never commit real values; `.env.example` must only contain placeholders.

## Local development (without Docker for the apps)

```bash
# 1. a Postgres instance, e.g. docker compose up db
# 2. backend
cd backend
export DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/site_tracker
export JWT_SECRET=<random string>
npx prisma migrate deploy
npm run dev            # http://localhost:3000

# 3. frontend (proxies /api to the backend)
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Use `VITE_API_TARGET=http://localhost:PORT npm run dev` if the backend is not on port 3000.

Changing `backend/prisma/schema.prisma`: run `npx prisma migrate dev --name <change>` to create a new migration.

### Sample data

To try pagination and filters without typing 25 sites by hand, sign up in the app first, then add sample sites to your own account (the script creates no accounts or passwords):

```bash
docker compose exec backend node scripts/seed-sites.js you@example.com 25
```

The last argument is the number of sites (default 25, max 200); every third site also gets two sample issues.

### Creating an admin

Signup always creates a normal user. To promote one, run SQL against the database:

```bash
docker compose exec db psql -U "$DB_USER" -d "$DB_NAME" -c "UPDATE \"User\" SET role='ADMIN' WHERE email='you@example.com';"
```

## API documentation and Postman

- Full reference: [`docs/API.md`](docs/API.md) (19 endpoints)
- Collection: [`postman/site-tracker.postman_collection.json`](postman/site-tracker.postman_collection.json). Import it, set the `baseUrl` variable if needed, and run the collection top to bottom. It creates throwaway users at runtime and deletes everything it created.
- CLI run: `npx newman run postman/site-tracker.postman_collection.json --env-var baseUrl=http://localhost:3000`

## Project structure

```
.
├── backend/
│   ├── prisma/            schema.prisma and migrations
│   └── src/
│       ├── index.js       app setup, middleware order
│       ├── routes/        auth, users, sites, siteIssues, issues
│       ├── middleware/    auth (cookie/JWT), validate (zod), errorHandler
│       └── lib/           prisma client, errors, query helpers
├── frontend/
│   ├── nginx.conf.template  static hosting + /api proxy
│   └── src/
│       ├── api/           all HTTP calls (no fetch in components)
│       ├── components/    reusable UI (lists, forms, filters)
│       ├── context/       AuthContext (session restore from cookie)
│       ├── hooks/         useAsync, useListParams (URL-backed filters)
│       └── pages/         one component per route
├── docs/API.md
├── postman/
└── docker-compose.yml
```
