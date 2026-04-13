import axios from './axios';

/**
 * Create a new digitization record for a patient
 */
export const createDigitizationRecord = async (patientId) => {
  try {
    const response = await axios.post('/digitization/create', { patientId });
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to create digitization record';
  }
};

/**
 * Upload document and trigger text extraction + summarization
 */
export const uploadDocumentAndProcess = async (digitizationRecordId, documentFile) => {
  try {
    const formData = new FormData();
    formData.append('document', documentFile);

    const response = await axios.post(`/digitization/${digitizationRecordId}/upload-and-process`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to process document';
  }
};

/**
 * Get all digitization records for a patient
 */
export const getDigitizationRecordsByPatient = async (patientId) => {
  try {
    const response = await axios.get(`/digitization/patient/${patientId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch digitization records';
  }
};

/**
 * Get digitization records assigned to logged-in doctor
 */
export const getAssignedDigitizationRecords = async (status) => {
  try {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const response = await axios.get(`/digitization/doctor/assigned${query}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch assigned digitization records';
  }
};

/**
 * Get a single digitization record
 */
export const getDigitizationRecord = async (digitizationRecordId) => {
  try {
    const response = await axios.get(`/digitization/${digitizationRecordId}`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to fetch digitization record';
  }
};

/**
 * Send digitization record to doctor
 */
export const sendDigitizationToDoctor = async (digitizationRecordId) => {
  try {
    const response = await axios.post(`/digitization/${digitizationRecordId}/send-to-doctor`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to send digitization';
  }
};

/**
 * Mark digitization as reviewed (doctor action)
 */
export const markDigitizationReviewed = async (digitizationRecordId) => {
  try {
    const response = await axios.post(`/digitization/${digitizationRecordId}/mark-reviewed`);
    return response.data.data;
  } catch (error) {
    throw error.response?.data?.message || 'Failed to mark digitization as reviewed';
  }
};
