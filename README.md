# MediSlot – AWDF Practical (ITUE301, Set B)

MediSlot is a role-based medical appointment system built with React + Vite, Express.js, MongoDB and Mongoose.

## Features

- Patient registration and JWT login
- Bcrypt password hashing
- Doctor directory and availability
- In-person and video appointments
- Video fee: 80% of consultation fee, rounded to the nearest rupee
- Duplicate booking prevention with HTTP 409 Conflict
- Patient cancellation
- Doctor status progression
- 60-second node-cache for doctor results
- `X-Cache: MISS/HIT` response headers
- Asynchronous EventEmitter SMS reminder simulation
- Request logging and centralized error handling
- Lazy-loaded Doctor Panel and page bundles

## Practical setup

### Requirements

- Node.js 18 or newer
- npm
- Local MongoDB or MongoDB Atlas

### 1. Configure backend

```bash
cd backend
cp .env.example .env
npm install
```

For macOS, port `5001` is used because port `5000` may be occupied by AirPlay/AirTunes.

```dotenv
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
```

For Atlas, use:

```dotenv
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER/medislot
```

### 2. Seed doctors

```bash
npm run seed
```

Seeded doctor example:

```text
Email: drashapatel@medislot.com
Password: doctor123
```

### 3. Start backend

```bash
npm start
```

API: `http://localhost:5001/api/v1`
Health: `http://localhost:5001/api/v1/health`

### 4. Configure and start frontend

```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

### 5. Production frontend build

```bash
npm run build
npm run preview
```

## API documentation

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a patient |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/doctors` | Public | Cached doctor directory |
| PATCH | `/doctors/:id` | Doctor/Admin | Update doctor availability |
| POST | `/appointments` | Patient | Create appointment |
| GET | `/appointments/my` | Patient | List own appointments |
| GET | `/appointments/doctor` | Doctor | List appointments assigned to that doctor |
| PATCH | `/appointments/:id/cancel` | Patient | Cancel a booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | Advance status one stage |

All protected requests use:

```text
Authorization: Bearer <JWT>
```

### Booking rules

Allowed slots: `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`.

Status progression:

```text
booked → checked-in → in-consultation → completed
```

A cancelled or completed appointment cannot move forward. Only a `booked` appointment may be cancelled.

### Verified test results from this workspace

The following actual tests were run on the local Express, MongoDB and Vite setup:

- MongoDB connection: PASS
- Collections `users`, `doctors`, `appointments`: PASS
- Exactly three seeded doctors: PASS
- Patient registration: `201 Created`
- Login: `200 OK`
- Missing JWT: `401 Authentication required`
- Wrong role: `403 Forbidden`
- Appointment booking: `201 Created`
- Repeating the same doctor/date/slot: `409 Conflict`
- Seeded unavailable doctor: `400 Bad Request`
- Appointment cancellation: `200 OK`, status `cancelled`
- Status progression: all stages returned `200 OK`
- Doctor cache: initial `MISS`, subsequent `HIT`
- Cache invalidation after availability update: `MISS` for the refreshed request
- Reminder: `[REMINDER] start` appeared before the `201` response; `[REMINDER] done` appeared after the configured two-second delay
- Vite production build: PASS
- Separate lazy-loaded DoctorPanel chunk: PASS

No screenshots or cache timing averages are claimed by this README unless they are captured or measured separately.

## Richardson Maturity Model

This API is approximately **Level 2** in the Richardson Maturity Model:

- Level 0 would expose a generic RPC-style endpoint.
- Level 1 uses resources such as `/appointments` and `/doctors`.
- Level 2 uses meaningful resource URIs, HTTP verbs and HTTP status codes. The project uses POST, GET and PATCH with statuses including 200, 201, 400, 401, 403, 404, 409 and 500.
- Level 3 requires hypermedia controls such as HATEOAS links. MediSlot does not implement Level 3.

## Submission documentation

Detailed viva notes and report placeholders are available in:

- `docs/VIVA_EXPLANATION.md`
- `docs/PDF_REPORT_STRUCTURE.md`
- `docs/SUBMISSION_CHECKLIST.md`

## Bundle-size evidence

The following values are measured using `npm run build` in this workspace. Use `dist` output for viva evidence.

| Build type | Main JS bundle | DoctorPanel chunk |
|---|---:|---:|
| Lazy-loaded application | 262.66 kB raw / 83.68 kB gzip | 1.45 kB raw / 0.71 kB gzip |
| Before lazy loading | Record your separate baseline build here | Not split separately |

Do not claim a “before” bundle-size reduction unless you actually build both versions. The lazy-loaded DoctorPanel chunk in the current build is genuine Vite output.

## Cache performance evidence

node-cache has a 60-second TTL. Measure timings using browser DevTools or a REST client. The table below must be filled with values from your own timing run.

| Request | Cache state | Time (ms) |
|---|---|---:|
| 1 | MISS | Measure |
| 2 | HIT | Measure |
| 3 | HIT | Measure |
| 4 | MISS after TTL/update | Measure |
| 5 | HIT | Measure |
| 6 | HIT | Measure |

```text
Average MISS = (sum of MISS timings) / number of MISS requests
Average HIT = (sum of HIT timings) / number of HIT requests
```

## Authentication testing

1. Register a patient through `/auth/register` or the UI.
2. Login through `/auth/login`.
3. Copy the returned JWT.
4. Send `Authorization: Bearer <JWT>` to appointment endpoints.
5. Expired or missing JWTs must return `401`.
6. Wrong roles must return `403`.

## Scaling analysis

- `node-cache` is process-local. Multiple API instances need Redis or another shared cache.
- The EventEmitter is process-local. Production can use BullMQ/Redis or a message broker.
- A database-level unique key such as `activeSlotKey` helps prevent duplicate active slots across races.
- JWT authentication keeps API instances stateless; database state remains shared in MongoDB.

## Viva evidence checklist

Capture real screenshots of:

1. Frontend dashboard and My Appointments filters
2. Doctor Panel status progression
3. Successful `201` booking response
4. Duplicate `409` response
5. `X-Cache: MISS` and `X-Cache: HIT`
6. Vite build output with lazy-loaded chunk names
7. Server log showing request response before `[REMINDER] done`
8. MongoDB document for an Appointment

Never commit `.env` or JWT secrets.

## GitHub submission

From the project root:

```bash
cd /Users/manav/Downloads/MediSlot_AWDF_SetB
git init
git branch -M main
git add .
git status
git commit -m "Complete MediSlot AWDF practical submission"
```

Create an empty public repository named `MediSlot-AWDF-Set-B` on GitHub, then attach and push it:

```bash
# Replace YOUR_GITHUB_USERNAME before running.
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/MediSlot-AWDF-Set-B.git
git push -u origin main
```

Before committing, verify `.env` and generated folders are excluded:

```bash
git check-ignore -v backend/.env frontend/.env frontend/dist/index.html node_modules
git status --ignored --short
```

`.env.example` files should remain in the repository because they contain placeholders only. Never commit real MongoDB passwords or JWT secrets.
