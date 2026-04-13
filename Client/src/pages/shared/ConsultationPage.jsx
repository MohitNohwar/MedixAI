import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  createConsultation,
  getConsultationsByPatient,
  updateConsultation,
} from "../../api/consultationApi";
import { getPatientById } from "../../api/patientApi";
import useAuth from "../../hooks/useAuth";
import styles from './ConsultationPage.module.css';
import pageStyles from '../pages.module.css';

const ConsultationPage = () => {
  const { patientId } = useParams();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    symptoms: "",
    notes: "",
    diagnosis: "",
  });

  const fetchPatient = async () => {
    try {
      const data = await getPatientById(patientId);
      setPatient(data.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch patient");
    }
  };

  const fetchConsultations = async () => {
    try {
      const data = await getConsultationsByPatient(patientId);
      setConsultations(data.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch consultations");
    }
  };

  useEffect(() => {
    fetchPatient();
    fetchConsultations();
  }, [patientId]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreateConsultation = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        patientId,
        symptoms: formData.symptoms,
        notes: formData.notes,
        diagnosis: formData.diagnosis,
      };

      const data = await createConsultation(payload);
      setMessage(data.message);

      setFormData({
        symptoms: "",
        notes: "",
        diagnosis: "",
      });

      fetchConsultations();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create consultation");
    }
  };

  const handleMarkCompleted = async (consultationId) => {
    setMessage("");
    setError("");

    try {
      const data = await updateConsultation(consultationId, {
        status: "completed",
      });
      setMessage(data.message);
      fetchConsultations();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update consultation");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Consultations for {patient?.fullName}</h1>
      </div>

      {message && <p className={pageStyles.message}>{message}</p>}
      {error && <p className={pageStyles.error}>{error}</p>}

      {user?.role === 'doctor' && (
        <div className={styles.formContainer}>
          <h2>Add New Consultation</h2>
          <form onSubmit={handleCreateConsultation} className={styles.form}>
            <div className={styles.formGroup}>
              <label>Symptoms</label>
              <textarea name="symptoms" value={formData.symptoms} onChange={handleChange} className={styles.textarea}></textarea>
            </div>
            <div className={styles.formGroup}>
              <label>Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleChange} className={styles.textarea}></textarea>
            </div>
            <div className={styles.formGroup}>
              <label>Diagnosis</label>
              <textarea name="diagnosis" value={formData.diagnosis} onChange={handleChange} className={styles.textarea}></textarea>
            </div>
            <button type="submit" className={`${pageStyles.btn} ${pageStyles.btnPrimary}`}>Add Consultation</button>
          </form>
        </div>
      )}

      <div className={styles.consultationList}>
        <h2>Previous Consultations</h2>
        {consultations.length > 0 ? (
          consultations.map(c => (
            <div key={c._id} className={styles.consultationCard}>
              <h3>Consultation on {new Date(c.createdAt).toLocaleDateString()}</h3>
              <p><strong>Doctor:</strong> {c.doctorId?.name}</p>
              <p><strong>Symptoms:</strong> {c.symptoms}</p>
              <p><strong>Notes:</strong> {c.notes}</p>
              <p><strong>Diagnosis:</strong> {c.diagnosis}</p>
              <p><strong>Status:</strong> {c.status}</p>
              {user?.role === 'doctor' && c.status !== 'completed' && (
                <button onClick={() => handleMarkCompleted(c._id)} className={`${pageStyles.btn} ${pageStyles.btnSuccess}`}>Mark as Completed</button>
              )}
            </div>
          ))
        ) : (
          <p>No previous consultations found.</p>
        )}
      </div>
    </div>
  );
};

export default ConsultationPage;