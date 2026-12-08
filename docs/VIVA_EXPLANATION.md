# MediSlot Viva Explanation — ITUE301 Set B

This guide explains the project in viva-friendly beginner language. It describes the implementation rather than claiming unperformed measurements.

## Task 1 — React and UI

MediSlot uses React 19 with Vite. `App.jsx` creates the browser routes using React Router. `AuthContext.jsx` stores the JWT and user role in localStorage and React context. `ProtectedRoute.jsx` prevents unauthenticated users from protected pages and redirects by role.

The patient pages cover login/registration, doctor booking, and appointment history. The reusable `AppointmentCard` renders the appointment number, status badge, date, slot, visit type and fee. Combined status and visit-type filters are implemented with `useMemo`.

The Doctor Panel is imported with `React.lazy` and wrapped with `Suspense`. Vite places it in a separate JavaScript chunk. The measured build chunk is `DoctorPanel-CZh-DF0r.js` at 1.45 kB raw and 0.71 kB gzip. No lazy-loading baseline was fabricated; the README leaves the before-lazy-loading column for a genuine comparison.

## Task 2 — Express and MongoDB backend

Express provides the HTTP API. Mongoose connects to MongoDB and defines separate models for `User`, `Doctor`, and `Appointment`.

The database has three collections: `users`, `doctors`, and `appointments`. The practical server uses port 5001 on macOS because port 5000 can be used by AirPlay/AirTunes.

The seed script recreates the doctor collection and creates three doctors:

- Dr. Asha Patel — Cardiology — ₹800 — available
- Dr. Rahul Shah — Dermatology — ₹500 — available
- Dr. Neha Desai — Pediatrics — ₹600 — unavailable

It also creates linked doctor accounts for role-based login.

## Task 3 — Authentication and authorization

Registration hashes the password using bcrypt with cost factor 10. MongoDB stores only the hash, not plain text. Login compares the submitted password with `bcrypt.compare()`.

Successful login creates a signed JWT containing the user ID, role, and doctor ID. The token expires after one hour. `authGuard` extracts `Bearer <token>` and verifies it. `authorize()` checks that the logged-in role is permitted for the route.

Missing JWT returns `401 Authentication required`. A valid JWT from the wrong role returns `403 Forbidden`.

## Task 4 — Appointment rules and caching

Appointment validation checks:

- A valid doctor ObjectId
- A valid date not in the past
- An allowed time slot
- An allowed visit type

Video appointments cost 80% of the standard fee, rounded with `Math.round()`. The doctor and slot cannot be double-booked by another active appointment. The application performs a lookup and the MongoDB `activeSlotKey` unique sparse index provides database-level protection.

Cancellation is only allowed for `booked` appointments and only by the patient who owns them. After cancellation, the active slot key is removed so that slot can be reused.

Doctor status moves only one stage at a time:

`booked -> checked-in -> in-consultation -> completed`

Node-cache stores the all-doctors response for 60 seconds. A first response is `X-Cache: MISS`; subsequent responses are `X-Cache: HIT`. Updating doctor availability deletes the cache key so the next request obtains fresh data.

## Task 5 — Events, logging and error handling

A global request logger records method, URL, status and duration. Server-side error middleware handles validation, duplicate-key, cast and general errors.

When an appointment is created, the controller emits an `appointment-booked` EventEmitter event. A listener receives the event and simulates a two-second SMS reminder using a timer. `emit()` does not wait for that listener, so the HTTP `201` response is sent first.

EventEmitter works inside one Node.js process. It is not durable across server restarts or multiple backend instances. Production scaling could use Redis pub/sub or a queue such as BullMQ.

## Richardson Maturity Model

The API is Level 2. It uses resource URLs, standard HTTP verbs and HTTP status codes. It does not provide HATEOAS hypermedia links, so it is not Level 3.

## Viva questions and short answers

**Why use JWT?** It allows stateless authentication for the API instances.

**Why bcrypt?** It stores salted password hashes instead of readable passwords.

**Why an authGuard?** It verifies the token and populates `req.user`.

**Why authorize middleware?** It prevents a patient or another role from calling doctor-only routes.

**How is duplicate booking prevented?** The application checks active slot values and MongoDB also uses a unique sparse `activeSlotKey` index.

**Why cache?** It avoids repeated MongoDB doctor queries and provides MISS/HIT evidence.

**What happens on cache update?** Doctor availability is updated and `doctors:all` is deleted immediately.

**Why is the reminder asynchronous?** It should not make users wait for SMS simulation work.

**Why React.lazy?** It separates selected pages into chunks that load only when required.
