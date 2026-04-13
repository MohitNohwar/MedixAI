# Server (Express + MongoDB)

Backend API for MEDIX_AI.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT auth
- Multer for uploads
- Tesseract OCR for document text extraction

## Setup

```bash
cd server
npm install
```

Create `.env` in `server/`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=optional
GEMINI_API_KEY=optional
```

Run in development:

```bash
npm run dev
```

Run in production mode:

```bash
npm start
```

Seed demo users:

```bash
npm run seed
```

## Seeded Users

- `admin@medix.com / 123456`
- `doctor@medix.com / 123456`
- `nurse@medix.com / 123456`

## API Base URL

- `http://localhost:5000/api`

## Route Groups

- `/api/auth`
  - `POST /login`
  - `GET /me`

- `/api/admin` (admin only)
  - `POST /doctors`
  - `POST /nurses`
  - `GET /users`
  - `PATCH /assign-nurse`
  - `POST /sync-nurse-profiles`

- `/api/patients` (nurse only)
  - `POST /`
  - `GET /`
  - `GET /:id`
  - `PATCH /:id`

- `/api/consultations`
  - `POST /` (nurse)
  - `GET /patient/:patientId` (doctor, nurse, admin)
  - `PATCH /:id` (doctor, nurse)

- `/api/scribe`
  - `POST /create` (nurse)
  - `POST /:scribeRecordId/upload-and-process` (nurse)
  - `POST /:scribeRecordId/process-transcript` (nurse)
  - `GET /patient/:patientId` (nurse, doctor)
  - `GET /doctor/assigned` (doctor)
  - `POST /:scribeRecordId/send-to-doctor` (nurse)
  - `POST /:scribeRecordId/mark-reviewed` (doctor)
  - `GET /:scribeRecordId` (nurse, doctor)

- `/api/digitization`
  - `POST /create` (nurse)
  - `POST /:digitizationRecordId/upload-and-process` (nurse)
  - `GET /patient/:patientId` (nurse, doctor)
  - `GET /doctor/assigned` (doctor)
  - `POST /:digitizationRecordId/send-to-doctor` (nurse)
  - `POST /:digitizationRecordId/mark-reviewed` (doctor)
  - `GET /:digitizationRecordId` (nurse, doctor)

## Workflow Statuses

Scribe and digitization use:

- `draft`
- `sent`
- `reviewed`

## File Uploads

- Audio uploads: `uploads/audio`
  - Allowed: wav, mp3, webm, ogg
  - Max size: 50MB

- Document uploads: `uploads/documents`
  - Allowed: png, jpg, jpeg, pdf
  - Max size: 20MB

## Static Upload Serving

Uploaded files are served by Express at:

- `/uploads/*`

## Health Check

- `GET /` returns: `MediX AI Pro backend is running`