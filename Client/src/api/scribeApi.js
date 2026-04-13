import axios from './axios';

/**
 * Create a new scribe record for a patient
 */
export const createScribeRecord = async (patientId) => {
  try {
    const response = await axios.post('/scribe/create', { patientId });
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to create scribe record';
  }
};

/**
 * Upload audio file and trigger transcription + SOAP generation
 */
export const uploadAudioAndProcess = async (scribeRecordId, audioBlob) => {
  try {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.wav');

    const response = await axios.post(`/scribe/${scribeRecordId}/upload-and-process`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to process audio';
  }
};

/**
 * Process live transcript and generate SOAP notes
 */
export const processTranscriptAndGenerateSoap = async (scribeRecordId, transcript) => {
  try {
    const response = await axios.post(`/scribe/${scribeRecordId}/process-transcript`, { transcript });
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to process transcript';
  }
};

/**
 * Get all scribe records for a patient
 */
export const getScribeRecordsByPatient = async (patientId) => {
  try {
    const response = await axios.get(`/scribe/patient/${patientId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch scribe records';
  }
};

/**
 * Get scribe records assigned to logged-in doctor
 */
export const getAssignedScribeRecords = async (status) => {
  try {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const response = await axios.get(`/scribe/doctor/assigned${query}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch assigned scribe records';
  }
};

/**
 * Get a single scribe record
 */
export const getScribeRecord = async (scribeRecordId) => {
  try {
    const response = await axios.get(`/scribe/${scribeRecordId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch scribe record';
  }
};

/**
 * Send scribe record to doctor
 */
export const sendScribeToDoctor = async (scribeRecordId) => {
  try {
    const response = await axios.post(`/scribe/${scribeRecordId}/send-to-doctor`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to send scribe';
  }
};

/**
 * Mark scribe as reviewed (doctor action)
 */
export const markScribeReviewed = async (scribeRecordId) => {
  try {
    const response = await axios.post(`/scribe/${scribeRecordId}/mark-reviewed`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to mark scribe as reviewed';
  }
};

