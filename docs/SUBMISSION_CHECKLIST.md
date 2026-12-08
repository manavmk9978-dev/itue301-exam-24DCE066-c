# AWDF Submission Checklist

## Source code

- [ ] Backend folder is complete
- [ ] Frontend folder is complete
- [ ] README setup instructions are complete
- [ ] Viva explanation is complete
- [ ] PDF report structure is complete
- [ ] Actual screenshots are inserted into the PDF only
- [ ] Cache timings are inserted only after real measurement
- [ ] Lazy-loading before/after bundle comparison is genuine

## Security

- [ ] `.env` files are ignored by Git
- [ ] `.env.example` contains placeholders only
- [ ] MongoDB credentials are not exposed
- [ ] JWT secret is not exposed
- [ ] Seed doctor password is only a demo credential
- [ ] JWT values are not pasted into documentation

## GitHub

- [ ] Git repository initialized
- [ ] Public repository created on GitHub
- [ ] Remote configured
- [ ] Files committed
- [ ] Public branch pushed
- [ ] GitHub file list verified
- [ ] No `node_modules`, `dist`, `.env`, or log files appear

## Practical verification

- [ ] MongoDB connected
- [ ] Three collections confirmed
- [ ] Doctor seed confirmed
- [ ] Registration confirmed
- [ ] Login confirmed
- [ ] JWT checks confirmed
- [ ] `201` booking confirmed
- [ ] `409` duplicate confirmed
- [ ] Unavailable doctor confirmed
- [ ] Cancellation confirmed
- [ ] Status progression confirmed
- [ ] Cache MISS/HIT confirmed
- [ ] Cache invalidation confirmed
- [ ] Reminder executed after API response
- [ ] DoctorPanel chunk appears in Vite build

## Final submission

- [ ] PDF report generated
- [ ] PDF includes student and course details
- [ ] PDF contains genuine screenshots only
- [ ] GitHub link is included
- [ ] README is visible on GitHub
- [ ] Project starts using the documented commands
