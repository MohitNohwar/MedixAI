# MEDIX_AI

MediX AI is a MERN healthcare workflow platform for role-based clinical operations.

It currently includes:
- Auth with JWT (`admin`, `doctor`, `nurse`)
- Patient management (nurse)
- Scribe workflow (audio -> transcript -> SOAP -> doctor review)
- Digitization workflow (document upload -> OCR -> summary -> doctor review)
- Consultation records API

## Monorepo Layout

- `Client/` React + Vite frontend
- `server/` Express + MongoDB backend

## Tech Stack

- Frontend: React, React Router, Axios, Vite
- Backend: Node.js, Express, Mongoose, JWT, Multer
- AI/OCR services: Tesseract OCR, Gemini summarization (with fallback behavior)

## Quick Start

### 1. Backend

```bash
cd server
npm install
```

Create `server/.env` with:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=optional
GEMINI_API_KEY=optional
```

Run backend:

```bash
npm run dev
```

Optional seed users:

```bash
npm run seed
```

Seeded credentials:
- `admin@medix.com / 123456`
- `doctor@medix.com / 123456`
- `nurse@medix.com / 123456`

### 2. Frontend

```bash
cd Client
npm install
npm run dev
```

Frontend expects backend at `http://localhost:5000/api`.

## Current Product Flows

### Nurse
- Login -> Nurse dashboard
- Manage patients (`/patients`, `/patients/add`, `/patients/:id`)
- Create and process scribe records
- Create and process digitization records
- Send records to assigned doctor

### Doctor
- Login -> Doctor dashboard (`/doctor/dashboard`)
- Dashboard counts pull assigned pending records (`sent` status)
- Review queue (`/doctor/review-queue`) lists assigned scribe and digitization records
- Mark records as reviewed

### Admin
- Create doctor and nurse users
- Assign nurse to doctor
- Manage user list

## Frontend Route Snapshot

- `/login`
- `/admin/dashboard`
- `/doctor/dashboard`
- `/doctor/review-queue`
- `/nurse/dashboard`
- `/patients`
- `/patients/add`
- `/patients/:id`
- `/patients/:patientId/scribe`
- `/patients/:patientId/scribe/:scribeId`
- `/patients/:patientId/digitization`
- `/patients/:patientId/digitization/:digitizationId`
- `/patients/:patientId/consultations`

Notes:
- In patient details, nurse action buttons currently show Scribe and Digitization.
- Consultation route still exists and can be opened directly by path.

## API Base Paths

- `/api/auth`
- `/api/admin`
- `/api/patients`
- `/api/consultations`
- `/api/scribe`
- `/api/digitization`

## Upload Storage

- Audio: `server/uploads/audio`
- Documents: `server/uploads/documents`

## Additional Docs

- Frontend details: `Client/README.md`
- Backend details: `server/README.md`