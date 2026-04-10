# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FIS 차량예약 시스템 — a static web app for internal vehicle reservation at 5 company centers (대전, 대구, 광주, 강릉, 부산). Each center has 2 vehicles. Employees log in via email OTP, reserve vehicles in 1-hour slots (24-hour coverage).

**Stack:** Pure HTML/CSS/ES Modules JavaScript — no build step, no npm, no framework
**Database:** Firebase Firestore
**Auth:** Firebase Auth (email/password under the hood) + custom OTP via EmailJS
**Hosting:** GitHub Pages (static files served directly)

## Setup (first-time)

1. Create Firebase project → enable **Email/Password** auth → create Firestore in production mode
2. Sign up at [emailjs.com](https://emailjs.com) → create service + template → get keys
3. In EmailJS, create a template with variables: `{{to_email}}`, `{{otp_code}}`, `{{valid_minutes}}`
4. Edit `js/firebase-config.js` — fill in Firebase config, EmailJS keys, and change `APP_SALT`
5. Add GitHub Pages domain to Firebase Auth **Authorized domains**
6. Apply `firestore.rules` in Firebase Console → Firestore → Rules
7. Deploy to GitHub Pages (Settings → Pages → branch: main, folder: /)
8. Log in as first user → manually set `role: 'admin'` in Firestore `users/{uid}` document
9. Go to `/pages/admin/seed.html` → click "초기 데이터 생성"
10. Go to `/pages/admin/vehicles.html` → fill in plate numbers and vehicle types

## Architecture

### Authentication Flow (OTP)
1. User enters `@fis.kr` email → `auth.js:sendOTP()` generates 6-digit code, hashes it with SHA-256, stores in Firestore `otps/{base64(email)}`, sends via EmailJS
2. User enters code → `auth.js:verifyOTPAndLogin()` verifies hash, then calls Firebase `signInWithEmailAndPassword` with a deterministic password derived as `SHA256(email + APP_SALT)`
3. If Firebase account doesn't exist, it's created automatically on first OTP verification
4. Admin can pre-create accounts via `pages/admin/users.html` (calls `createUserByAdmin`)

### Key Security Note
The Firebase password is derived from `email + APP_SALT`. `APP_SALT` is in the source code. For a private GitHub repo this is acceptable; for a public repo, the OTP is the primary security layer (Firestore rules enforce `@fis.kr` domain).

### File Structure
```
js/
  firebase-config.js  — Firebase init, EmailJS config, APP_SALT (edit this first)
  auth.js             — OTP send/verify, login/create, getUserProfile
  router.js           — requireAuth(), requireAdmin(), redirectIfLoggedIn()
  ui.js               — showToast(), showModal(), setLoading(), date utils
  timeslot.js         — computeSlotStatuses(), isOverlapping(), formatHour()
  vehicle.js          — getAllCenters(), getVehiclesByCenter(), CRUD
  reservation.js      — createReservation() with Firestore transaction, CRUD
  seed.js             — seedData() for initial 5 centers + 10 placeholder vehicles
css/
  main.css            — CSS variables, reset, all shared components
  auth.css            — Login page OTP flow styles
  dashboard.css       — Timeslot grid, reservation card styles
  admin.css           — Sidebar layout, admin table styles
pages/
  login.html          — Two-step OTP login (email → code)
  dashboard.html      — Timeslot grid by center+date; click slot → reservation
  reservation.html    — Create reservation (URL params: vehicleId, centerId, date, startHour)
  my-reservations.html — View/cancel own reservations
  admin/
    index.html        — All reservations table with filters
    vehicles.html     — Vehicle CRUD (modal)
    users.html        — User list, role management, add employee accounts
    seed.html         — One-time data seeding
firestore.rules       — Copy to Firebase Console
```

### Firestore Collections
- `centers/{id}` — name, location, order
- `vehicles/{id}` — centerId, centerName, plateNumber, vehicleType, modelYear, status
- `users/{uid}` — email, displayName, role (user|admin)
- `reservations/{id}` — vehicleId, centerId, userId, date (YYYY-MM-DD), startHour (int), endHour (int), status (confirmed|cancelled)
- `otps/{base64email}` — hashedOTP, expiry (ms), createdAt

### Timeslot Logic
- Hours 0–23 represent 00:00–23:00 (24-hour)
- `startHour=10, endHour=12` means 10:00~12:00 (occupies hours 10 and 11)
- `computeSlotStatuses()` returns per-hour status: `'available'|'booked'|'past'|{type:'mine',...}`
- `createReservation()` uses a Firestore transaction to prevent double-booking

### Path conventions
- From `pages/*.html`: import JS as `../js/`, CSS as `../css/`
- From `pages/admin/*.html`: import JS as `../../js/`, CSS as `../../css/`
- All Firebase SDK imports use CDN: `https://www.gstatic.com/firebasejs/10.12.0/`

## Common Tasks

**Add a new center:** Add to `CENTERS` array in `js/seed.js` and update the description above.

**Change OTP expiry:** Edit the `10 * 60 * 1000` value in `js/auth.js:sendOTP()`.

**Add a new admin page:** Copy an existing admin page, update sidebar `active` class, add to nav.

**Change allowed email domain:** Update `ALLOWED_DOMAIN` in `js/auth.js` and the regex in `firestore.rules`.
