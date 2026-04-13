import axiosInstance from "./axios";

export const createPatient = async (patientData) => {
  const response = await axiosInstance.post("/patients", patientData);
  return response.data;
};

export const getAllPatients = async () => {
  const response = await axiosInstance.get("/patients");
  return response.data;
};

export const getPatientById = async (patientId) => {
  const response = await axiosInstance.get(`/patients/${patientId}`);
  return response.data;
};

export const updatePatient = async (patientId, patientData) => {
  const response = await axiosInstance.patch(`/patients/${patientId}`, patientData);
  return response.data;
};