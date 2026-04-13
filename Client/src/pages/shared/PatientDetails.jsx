import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPatientById, updatePatient } from "../../api/patientApi";
import useAuth from "../../hooks/useAuth";
import styles from './PatientDetails.module.css';

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [formData, setFormData] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchPatient = async () => {
    try {
      const data = await getPatientById(id);
      setPatient(data.data);
      setFormData({
        fullName: data.data.fullName || "",
        age: data.data.age || "",
        gender: data.data.gender || "",
        phone: data.data.phone || "",
        address: data.data.address || "",
        bloodGroup: data.data.bloodGroup || "",
        allergies: data.data.allergies?.join(", ") || "",
        chronicDiseases: data.data.chronicDiseases?.join(", ") || "",
        emergencyContactPhone: data.data.emergencyContactPhone || "",
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch patient");
    }
  };

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    
    if (name === "phone" || name === "emergencyContactPhone") {
      value = value.replace(/[^0-9]/g, "").slice(0, 10);
    }
    
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
      };

      const data = await updatePatient(id, payload);
      setMessage(data.message);
      fetchPatient();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update patient");
    }
  };
  

  if (!formData) {
    return <h2 style={{ padding: "20px" }}>Loading patient...</h2>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Patient Details</h1>
      </div>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className={styles.detailsGrid}>
        <div className={styles.detailsCard}>
          <h2>Information</h2>
          {patient && (
            <>
              <div className={styles.detailItem}><strong>Assigned Doctor:</strong> {patient.assignedDoctorId?.name || "N/A"}</div>
              <div className={styles.detailItem}><strong>Created By:</strong> {patient.createdBy?.name || "N/A"}</div>
            </>
          )}
          <form onSubmit={handleUpdate}>
            {Object.keys(formData).map(key => (
              <div className={styles.detailItem} key={key}>
                <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: </strong>
                <input type="text" name={key} value={formData[key]} onChange={handleChange} />
              </div>
            ))}
            <button type="submit">Update Patient</button>
          </form>
        </div>

        <div className={styles.actionsCard}>
          <h2>Clinical Actions</h2>
          <div className={styles.actionButtons}>
            {user?.role === 'nurse' && (
              <>
                <button onClick={() => navigate(`/patients/${id}/scribe`)} className={`${styles.actionButton} ${styles.scribeButton}`}>Scribe Consultation</button>
                <button onClick={() => navigate(`/patients/${id}/digitization`)} className={`${styles.actionButton} ${styles.digitizeButton}`}>Digitize Document</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;