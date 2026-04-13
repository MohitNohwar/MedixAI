# Scribe Backend: Schema-Matched Corrections ✅

## Files Corrected

### 1. **server/src/routes/scribe.routes.js** ✅

#### Issues Fixed:
- ❌ `roleMiddleware(['nurse'])` → ✅ `roleMiddleware('nurse')`
- ❌ `roleMiddleware(['nurse', 'doctor'])` → ✅ `roleMiddleware('nurse', 'doctor')`
- ❌ Route ordering (dynamic before specific) → ✅ Routes reordered (specific before dynamic)
- ❌ Parameter handling inconsistent → ✅ All routes use `:scribeRecordId` in path

#### Route Structure (Corrected):
```javascript
POST   /api/scribe/create                              // Create draft
POST   /api/scribe/:scribeRecordId/upload-and-process  // Upload audio
GET    /api/scribe/patient/:patientId                  // List records for patient
POST   /api/scribe/:scribeRecordId/send-to-doctor      // Send to doctor
POST   /api/scribe/:scribeRecordId/mark-reviewed       // Mark reviewed
GET    /api/scribe/:scribeRecordId                     // Get single (LAST - dynamic route)
```

---

### 2. **server/src/controllers/scribe.controller.js** ✅

#### Issues Fixed:

| Issue | Old | New |
|-------|-----|-----|
| Patient doctor reference | `patient.doctorId` | `patient.assignedDoctorId` |
| Patient nurse reference | `patient.nurseId` ✗ (field doesn't exist) | Removed - use NurseProfile instead |
| Access control for nurse | Missing | Added `canNurseAccessPatient()` helper |
| Nurse-patient matching | Not verified | Checks `NurseProfile.assignedDoctorId` == `Patient.assignedDoctorId` |
| User field populate | `.populate('fullName')` | `.populate({ path: 'user', select: 'name' })` |
| Patient field populate | `.populate('name')` | `.populate({ path: 'patientId', select: 'fullName' })` |
| Parameter extraction | `req.body.scribeRecordId` | `req.params.scribeRecordId` |
| Status validation | Not checked | Added proper status checks |
| Doctor access control | Missing owner check | Added `doctorId == req.user.id` check |

#### Helper Function Added:
```javascript
const canNurseAccessPatient = async (nurseId, patientId) => {
  const patient = await Patient.findById(patientId);
  const nurseProfile = await NurseProfile.findOne({ userId: nurseId });
  
  // Nurse's doctor must match patient's doctor
  return nurseProfile.assignedDoctorId.toString() === 
         patient.assignedDoctorId.toString();
};
```

#### Per-Function Corrections:

**createScribeRecord()**
- ✅ Verifies nurse can access patient via NurseProfile
- ✅ Uses `patient.assignedDoctorId` instead of `patient.doctorId`
- ✅ Returns 403 if access denied

**uploadAudioAndProcess()**
- ✅ Gets `scribeRecordId` from `req.params` not `req.body`
- ✅ Verifies nurse owns the record
- ✅ Routes to: `/api/scribe/:scribeRecordId/upload-and-process`

**getScribeRecordsByPatient()**
- ✅ Removed `patient.nurseId` check (doesn't exist)
- ✅ Uses `canNurseAccessPatient()` for nurse access
- ✅ Doctor checks `patient.assignedDoctorId == req.user.id`
- ✅ Populates with correct field names: `name` for User, `fullName` for Patient

**getScribeRecord()**
- ✅ Fixed all populate calls to use correct field names
- ✅ Proper access control for nurse and doctor

**sendScribeToDoctor()**
- ✅ Gets `scribeRecordId` from `req.params` not `req.body`
- ✅ Verifies nurse owns the record before sending
- ✅ Changes status: `draft` → `sent`
- ✅ Routes to: `/api/scribe/:scribeRecordId/send-to-doctor`

**markScribeReviewed()**
- ✅ Gets `scribeRecordId` from `req.params` not `req.body`
- ✅ Verifies assigned doctor owns the record
- ✅ Validates status is `sent` before marking reviewed
- ✅ Routes to: `/api/scribe/:scribeRecordId/mark-reviewed`

---

### 3. **Client/src/api/scribeApi.js** ✅

#### Changes Made:
- ✅ `uploadAudioAndProcess()`: Moved `scribeRecordId` to URL path
- ✅ `sendScribeToDoctor()`: Moved `scribeRecordId` to URL path, removed body
- ✅ `markScribeReviewed()`: Moved `scribeRecordId` to URL path, removed body

---

## Schema Alignment Verified ✅

### Patient Model:
- `fullName` → ✅ Used correctly in populates
- `assignedDoctorId` → ✅ Used instead of `doctorId`
- `createdBy` → ✅ Field exists, can be tracked

### User Model:
- `name` → ✅ Used instead of `fullName` in populates
- No `fullName` field → ✅ Code updated to use `name`

### NurseProfile Model:
- `userId` → ✅ Referenced for lookups
- `assignedDoctorId` (singular) → ✅ Used for nurse access verification
- One doctor per nurse → ✅ Access control reflects this

### Auth Middleware:
- Sets `req.user` with decoded token ✅
- Signature `roleMiddleware('role1', 'role2')` (varargs) ✅

---

## Access Control Flow (Now Correct) ✅

### Nurse Creating Scribe:
1. Authenticate via authMiddleware → Sets `req.user.id` and `req.user.role`
2. Check role via roleMiddleware('nurse')
3. Verify patient exists
4. **NEW**: Verify nurse's assigned doctor == patient's assigned doctor
5. Create record with `doctorId = patient.assignedDoctorId`

### Nurse Uploading Audio:
1. Authenticate
2. Check role
3. Get record by ID
4. **NEW**: Verify `record.nurseId == req.user.id`
5. Transcribe and generate SOAP notes

### Doctor Reviewing:
1. Authenticate
2. Check role
3. Get record (or list for patient)
4. **NEW**: Verify `record.doctorId == req.user.id`
5. Mark as reviewed, status: `sent` → `reviewed`

---

## Status Workflow (Now Enforced) ✅

```
draft (created)
  ↓
sent (nurse sends to doctor)
  ↓
reviewed (doctor marks reviewed)
```

- Draft records: Only the creating nurse can upload audio or send
- Sent records: Only the assigned doctor can mark reviewed
- Cannot send from any status except draft
- Cannot mark reviewed unless status is sent

---

## Testing Checklist

- [ ] Backend server runs without errors (`npm run dev`)
- [ ] Frontend compiles without errors (`npm run dev` in Client/)
- [ ] Navigate to Patient Details → Open Scribe should load immediately
- [ ] Nurse creates scribe for their assigned patient (should work)
- [ ] Nurse tries to create scribe for patient under different doctor (should fail with 403)
- [ ] Nurse uploads audio → Gets transcript + SOAP notes
- [ ] Nurse sends to doctor → Status changes to `sent`
- [ ] Doctor sees record in their dashboard
- [ ] Doctor marks as reviewed → Status changes to `reviewed`

---

## API Response Format

All endpoints return:
```json
{
  "success": true,
  "data": { /* scribe record or array */ },
  "message": "Optional success message"
}
```

Error responses (400, 403, 404, 500):
```json
{
  "message": "Error description",
  "error": "Detailed error message" /* On 500 */
}
```
