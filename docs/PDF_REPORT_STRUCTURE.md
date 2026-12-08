# MediSlot AWDF Practical Report Structure

Use this structure to create your PDF submission. Insert only screenshots captured from your own running application and only measurements measured by you.

## Front matter

- College name
- Student name
- Roll number
- Course: ITUE301 — Advanced Web Development Framework Practical
- Set: B
- Project: MediSlot — Online Appointment System
- Submission date
- Real project logo or title graphic, if desired

## 1. Introduction

- Project purpose
- Problem statement
- Patient and doctor roles
- Scope of Set B

## 2. Technology stack

- React
- Vite
- React Router
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- node-cache
- Node EventEmitter

## 3. System architecture

Place a diagram created from the real project structure:

```text
Browser / React
      |
      | REST requests + JWT
      v
Express routes -> middleware -> controllers -> Mongoose models
      |                                      |
      |                                      v
      |                                   MongoDB
      v
node-cache / EventEmitter listener
```

## 4. Database design

Include screenshots of your own MongoDB collections/documents.

- `users` collection
- `doctors` collection
- `appointments` collection
- User schema fields
- Doctor schema fields
- Appointment schema fields
- Relationships and indexes

**Screenshot placeholder:** `[INSERT genuine MongoDB Compass users collection screenshot]`
**Screenshot placeholder:** `[INSERT genuine MongoDB Compass appointment document screenshot]`

## 5. Task A — React frontend

Include genuine UI screenshots:

- Login and registration
- Book Appointment
- Dynamic payable fee
- My Appointments
- Status and visit-type filters
- Doctor Panel
- Protected route behaviour
- Mobile view

**Screenshot placeholder:** `[INSERT genuine patient dashboard screenshot]`
**Screenshot placeholder:** `[INSERT genuine DoctorPanel screenshot]`

Explain:

- React Router
- AuthContext
- ProtectedRoute
- Reusable AppointmentCard
- Status badges
- React.lazy and Suspense

## 6. Task B — Express REST API

Include a real API route table:

- Original eight examination endpoints
- Additional `/appointments/doctor` endpoint used by the Doctor Panel
- HTTP methods and access roles

**Screenshot placeholder:** `[INSERT genuine POST /auth/register 201 response]`
**Screenshot placeholder:** `[INSERT genuine POST /auth/login 200 response]`

## 7. Task C — Security

Explain bcrypt, JWT, authGuard, authorize middleware and 401/403 behaviour.

**Screenshot placeholder:** `[INSERT genuine missing-JWT 401 response]`
**Screenshot placeholder:** `[INSERT genuine wrong-role 403 response]`

## 8. Task D — Booking rules

Explain:

- Slot validation
- Dynamic video fee
- Unavailable doctor response
- Duplicate `409`
- Cancellation rule
- Status progression
- Unique `activeSlotKey`

**Screenshot placeholder:** `[INSERT genuine 201 booking response]`
**Screenshot placeholder:** `[INSERT genuine 409 duplicate response]`
**Screenshot placeholder:** `[INSERT genuine unavailable doctor 400 response]`

## 9. Task E — Performance and asynchronous processing

Explain:

- 60-second node-cache TTL
- `X-Cache: MISS/HIT`
- Cache invalidation
- EventEmitter listener
- Request response timing
- React lazy loading

**Screenshot placeholder:** `[INSERT genuine X-Cache MISS header]`
**Screenshot placeholder:** `[INSERT genuine X-Cache HIT header]`
**Screenshot placeholder:** `[INSERT genuine server reminder timing log]`
**Screenshot placeholder:** `[INSERT genuine Vite build output]`

### Genuine cache measurement table

Do not fill this table until you perform actual timing tests.

| Request | Cache state | Measured time (ms) |
|---|---|---:|
| 1 | MISS | [YOUR VALUE] |
| 2 | HIT | [YOUR VALUE] |
| 3 | HIT | [YOUR VALUE] |
| 4 | MISS/HIT after invalidation or expiry | [YOUR VALUE] |
| 5 | HIT | [YOUR VALUE] |
| 6 | HIT/MISS according to test | [YOUR VALUE] |

Average MISS: [CALCULATED ONLY FROM YOUR VALUES]
Average HIT: [CALCULATED ONLY FROM YOUR VALUES]

### Genuine bundle comparison table

Create a before-lazy-loading build only if you temporarily build the code in that state and retain real output.

| Build | Main JS | Lazy chunk |
|---|---:|---:|
| Before lazy loading | [YOUR measured value] | [NOT AVAILABLE unless genuinely built] |
| After lazy loading | 262.66 kB raw / 83.68 kB gzip | DoctorPanel 1.45 kB / 0.71 kB gzip |

## 10. Richardson Maturity Model

Explain Level 0 through Level 3 and identify the API as approximately Level 2.

## 11. Testing summary

Use only PASS/FAIL/NOT TESTED values supported by execution logs.

| Test | Status |
|---|---|
| MongoDB connection | PASS |
| Collections exist | PASS |
| Doctor seed | PASS |
| Registration/login | PASS |
| JWT missing/wrong role | PASS |
| Successful booking | PASS |
| Duplicate 409 | PASS |
| Unavailable doctor | PASS |
| Cancellation | PASS |
| Status progression | PASS |
| Cache MISS/HIT | PASS |
| Cache invalidation | PASS |
| EventEmitter non-blocking behavior | PASS |
| Lazy chunk build | PASS |

## 12. Scaling and limitations

- Process-local node-cache needs Redis for multiple instances
- Process-local EventEmitter needs queue/pub-sub in production
- JWT is stateless
- MongoDB remains shared state
- `activeSlotKey` helps prevent active duplicate slots

## 13. Source-code repository

- GitHub public URL
- README setup instructions
- `.env.example` instructions
- `.env` excluded
- No real credentials or JWT values

## 14. Viva questions and answers

Summarize important explanations from `docs/VIVA_EXPLANATION.md`.

## 15. Conclusion

Summarize implementation and actual testing only.
