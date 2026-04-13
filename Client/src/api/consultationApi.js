import axiosInstance from "./axios";

export const createConsultation = async (consultationData) => {
  const response = await axiosInstance.post("/consultations", consultationData);
  return response.data;
};

export const getConsultationsByPatient = async (patientId) => {
  const response = await axiosInstance.get(`/consultations/patient/${patientId}`);
  return response.data;
};

export const updateConsultation = async (consultationId, consultationData) => {
  const response = await axiosInstance.patch(
    `/consultations/${consultationId}`,
    consultationData
  );
  return response.data;
};