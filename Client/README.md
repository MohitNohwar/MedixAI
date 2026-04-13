# Client (React + Vite)

Frontend for MEDIX_AI healthcare workflow platform.

## Stack

- React 19
- Vite
- React Router
- Axios

## Setup

```bash
cd Client
npm install
npm run dev
```

Build:

```bash
npm run build
```

Preview build:

```bash
npm run preview
```

## Backend Dependency

API base URL is configured in `src/api/axios.js`:

- `http://localhost:5000/api`

Start backend first to use authenticated and data-driven pages.

## Auth and Session

- Token stored in `localStorage` key: `token`
- Auth context in `src/context/AuthContext.jsx`
- Protected routing via:
	- `src/routes/ProtectedRoute.jsx`
	- `src/routes/RoleRoute.jsx`

## App Routes (Current)

- `/login`
- `/unauthorized`
- `/admin/dashboard` (admin)
- `/doctor/dashboard` (doctor)
- `/doctor/review-queue` (doctor)
- `/nurse/dashboard` (nurse)
- `/patients` (nurse)
- `/patients/add` (nurse)
- `/patients/:id` (nurse)
- `/patients/:patientId/scribe` (nurse)
- `/patients/:patientId/scribe/:scribeId` (nurse or doctor view path)
- `/patients/:patientId/digitization` (nurse)
- `/patients/:patientId/digitization/:digitizationId` (nurse or doctor view path)
- `/patients/:patientId/consultations`

## Key Feature Modules

- Auth API: `src/api/authApi.js`
- Admin API: `src/api/adminApi.js`
- Patient API: `src/api/patientApi.js`
- Consultation API: `src/api/consultationApi.js`
- Scribe API: `src/api/scribeApi.js`
- Digitization API: `src/api/digitizationApi.js`

## Scribe and Digitization Status Flow

The frontend expects these statuses:

- `draft` -> record created
- `sent` -> sent to doctor
- `reviewed` -> doctor reviewed

Doctor dashboard and review queue pull assigned scribe/digitization records from:

- `GET /api/scribe/doctor/assigned`
- `GET /api/digitization/doctor/assigned`

## UI Behavior Notes

- Patient details nurse actions currently include Scribe and Digitization.
- Consultation action button is not shown in patient details, but consultation route/API still exists.

## Folder Highlights

- `src/pages/auth` login
- `src/pages/admin` admin dashboard
- `src/pages/doctor` doctor dashboard + review queue
- `src/pages/nurse` nurse dashboard + scribe + digitization
- `src/pages/shared` patients and patient details
