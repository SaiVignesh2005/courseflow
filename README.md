# CourseFlow

A course enrollment platform where students browse and register for courses filtered by their department and semester, with automatic waitlisting, admin course management, and real-time updates across all connected clients.

## Features

- **Authentication** — roll-number/password login issuing a JWT, with `student`/`admin` roles
- **Course browsing** — students see only courses open to their department and semester (or open to all)
- **Enroll / drop / waitlist** — enrolling in a full course automatically waitlists the student; dropping promotes the next waitlisted student
- **Admin course management** — create, update, and delete courses, including per-course department/semester restrictions
- **Live updates** — Socket.IO broadcasts `courseUpdated` on every enroll/drop/create/update/delete so every connected client refreshes without a manual reload

## Architecture

Two independent apps — not a monorepo/workspace. The client talks to the server exclusively over REST, plus a Socket.IO channel for live course updates.

```mermaid
flowchart LR
  subgraph client [Client — React 19 / Vite]
    Pages[pages]
    API[api/api.ts]
    Socket[socket.io-client]
  end
  subgraph server [Server — Express 5]
    AuthRoutes["/api/auth"]
    CourseRoutes["/api/courses"]
    DocsRoutes["/api/docs"]
    Controllers[controllers]
    Models[Mongoose models]
    IO[Socket.IO server]
  end
  DB[(MongoDB)]

  Pages --> API
  API --> AuthRoutes
  API --> CourseRoutes
  AuthRoutes --> Controllers
  CourseRoutes --> Controllers
  Controllers --> Models
  Models --> DB
  Controllers --> IO
  Socket <--> IO
```

## Tech stack

| Layer | Stack |
| --- | --- |
| Client | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Socket.IO client |
| Server | Express 5, Mongoose 9, Socket.IO 4, JWT (`jsonwebtoken`), bcrypt |
| Testing | Vitest, Supertest, `mongodb-memory-server` (server), Testing Library (client) |
| Docs | OpenAPI 3 spec served via Swagger UI |

## Setup

### Prerequisites

- Node.js 20+
- A MongoDB connection string (Atlas or local). If unset/unreachable, the server automatically falls back to an in-memory MongoDB instance via `mongodb-memory-server` — convenient for local development, but data doesn't persist across restarts.

### Server

```bash
cd server
npm install
```

Create `server/.env`:

```
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=some-long-random-secret
PORT=5000
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev     # nodemon + ts-node, http://localhost:5000
npm run build   # tsc -p tsconfig.json
npm test        # vitest run (auth, enrollment, waitlist, registration-rules suites)
```

Seed sample data (optional, requires `MONGO_URI` to point at a real database):

```bash
npx ts-node --transpile-only seedUsers.ts     # student/admin accounts, password: 1234
npx ts-node --transpile-only seedCourses.ts   # sample courses across departments/semesters
```

### Client

```bash
cd client
npm install
```

Create `client/.env` (optional — defaults to `http://localhost:5000`):

```
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
npm test         # vitest run (navbar, login, courses, api interceptor)
```

## Folder structure

```
client/
  src/
    api/            # axios instance + Bearer-token interceptor
    components/     # navbar
    pages/          # login, courses, enrolledCourses, createCourse
    types/          # shared API/domain types

server/
  src/
    app.ts               # createApp()/createServerWithSocket() factories
    config/db.ts          # Mongo connection (+ memory-server fallback)
    controllers/          # authController, courseController
    docs/openapi.yaml      # API spec served at /api/docs
    middleware/            # auth, admin, error-handling middleware
    models/                # User, Course (Mongoose schemas)
    routes/                # authRoutes, courseRoutes, docsRoutes
    tests/                 # Vitest + Supertest suites
    types/                 # shared server-side types
  server.ts              # entry point
  seedUsers.ts / seedCourses.ts
```

## API overview

Full interactive documentation: start the server and open `http://localhost:5000/api/docs` (Swagger UI, backed by [server/src/docs/openapi.yaml](server/src/docs/openapi.yaml)).

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | — | Roll-number/password login, returns a JWT |
| GET | `/api/auth/profile` | Bearer | Current user's profile |
| GET | `/api/courses` | Bearer | Courses filtered to the caller's department/semester, with computed `isEnrolled`/`isFull`/`isWaitlisted`/`seatsAvailable` |
| GET | `/api/courses/enrolled` | Bearer | Courses the caller is enrolled in |
| GET | `/api/courses/:id` | Bearer | Single course |
| POST | `/api/courses` | Admin | Create a course |
| PUT | `/api/courses/:id` | Admin | Update a course |
| DELETE | `/api/courses/:id` | Admin | Delete a course |
| POST | `/api/courses/:id/enroll` | Bearer | Enroll, or waitlist if full |
| DELETE | `/api/courses/:id/drop` | Bearer | Drop; promotes the first waitlisted student |
| DELETE | `/api/courses/:id/leave-waitlist` | Bearer | Leave the waitlist |

## Design decisions

- **Enrollment is stored on the course, not a join table.** `Course.students` / `Course.waitlist` are arrays of user ObjectIds embedded directly on the course document. There's an unused `Enrollment` model in `server/src/models/` from an earlier direction — it isn't wired into any route and can be ignored (or removed) without affecting behavior.
- **Department/semester filtering is opt-in per course.** `allowedDepartments`/`allowedSemesters` default to empty arrays, meaning "open to everyone." A course only restricts visibility once at least one value is added to either list.
- **Enroll/waitlist transitions use MongoDB transactions.** `enrollCourse` runs inside a session so the "already enrolled/waitlisted" check and the array push happen atomically — this requires MongoDB to be running as a replica set (the test suite spins up a single-node one via `mongodb-memory-server`).
- **Real-time updates broadcast to everyone, not per-room.** Every enroll/drop/create/update/delete emits `courseUpdated` to all connected sockets; clients just refetch `/api/courses` on receipt. Simple, but means every client refetches on every change — fine at this scale, worth revisiting with per-department rooms if it grows.
- **JWT auth, no refresh tokens.** Tokens are issued with a 7-day expiry and carried as a Bearer header; there's no refresh/rotation flow.

## Deployment

- **Client** is set up for Vercel (`client/vercel.json` rewrites all paths to `/` for client-side routing). Set `VITE_API_URL` to the deployed server's URL in the Vercel project's environment variables.
- **Server** is a plain Node/Express process — deploy to any Node host (Render, Railway, a VM, etc.) with `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` set. `npm run build && node -r ts-node/register/transpile-only server.ts`, or adapt to run the compiled `dist/` output.
- Live demo: [coming soon](#)

## Development

```bash
# server
cd server && npm run dev

# client
cd client && npm run dev
```

Before opening a PR: `npm run build` and `npm test` in both `client/` and `server/` should pass. There's no CI configured yet — these are run locally.
