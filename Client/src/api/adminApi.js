import axiosInstance from "./axios";

export const createDoctor = async (doctorData) => {
  const response = await axiosInstance.post("/admin/doctors", doctorData);
  return response.data;
};

export const createNurse = async (nurseData) => {
  const response = await axiosInstance.post("/admin/nurses", nurseData);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await axiosInstance.get("/admin/users");
  return response.data;
};

export const assignNurseToDoctor = async (assignmentData) => {
  const response = await axiosInstance.patch(
    "/admin/assign-nurse",
    assignmentData
  );
  return response.data;
};

export const syncNurseProfiles = async () => {
  const response = await axiosInstance.post("/admin/sync-nurse-profiles");
  return response.data;
};
