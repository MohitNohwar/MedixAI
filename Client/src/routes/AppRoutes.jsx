// AppRoutes.jsx
// Main app routes will go here
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/public/Home";
import Login from "../pages/auth/Login";
import AdminDashboard from "../pages/admin/Dashboard";
import DoctorDashboard from "../pages/doctor/Dashboard";
import NurseDashboard from "../pages/nurse/Dashboard";
import Unauthorized from "../pages/misc/Unauthorized";
import NotFound from "../pages/misc/NotFound";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import Patients from "../pages/shared/Patients";
import AddPatient from "../pages/shared/AddPatient";
import PatientDetails from "../pages/shared/PatientDetails";
import ConsultationPage from "../pages/shared/ConsultationPage";
import ScribePage from "../pages/nurse/ScribePage";
import DigitizationPage from "../pages/nurse/DigitizationPage";
import ReviewQueue from "../pages/doctor/ReviewQueue";
import BackButton from "../components/BackButton";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <BackButton />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["doctor"]} />}>
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/review-queue" element={<ReviewQueue />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["nurse"]} />}>
            <Route path="/nurse/dashboard" element={<NurseDashboard />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["nurse"]} />}>
            <Route path="/patients" element={<Patients />} />
            <Route path="/patients/add" element={<AddPatient />} />
            <Route path="/patients/:id" element={<PatientDetails />} />
            <Route path="/patients/:patientId/scribe" element={<ScribePage />} />
            <Route path="/patients/:patientId/scribe/:scribeId" element={<ScribePage />} />
            <Route path="/patients/:patientId/digitization" element={<DigitizationPage />} />
            <Route path="/patients/:patientId/digitization/:digitizationId" element={<DigitizationPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allowedRoles={["admin", "doctor", "nurse"]} />}>
          <Route
            path="/patients/:patientId/consultations"
            element={<ConsultationPage />}
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
