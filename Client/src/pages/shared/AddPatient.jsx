import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPatient } from "../../api/patientApi";
import styles from "./AddPatient.module.css";

const AddPatient = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "",
    phone: "",
    address: "",
    bloodGroup: "",
    allergies: "",
    chronicDiseases: "",
    emergencyContactPhone: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
      };

      const data = await createPatient(payload);
      setMessage(data.message);

      setFormData({
        fullName: "",
        age: "",
        gender: "",
        phone: "",
        address: "",
        bloodGroup: "",
        allergies: "",
        chronicDiseases: "",
        emergencyContactPhone: "",
      });

      setTimeout(() => {
        navigate("/patients");
      }, 1000);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create patient");
    }
  };

  return (
    <div className={styles.formContainer}>
      <h1>Add Patient</h1>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p className={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label>Full Name</label>
          <input name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Age</label>
          <input name="age" type="number" placeholder="Age" value={formData.age} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Gender</label>
          <select name="gender" value={formData.gender} onChange={handleChange} className={styles.input}>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Phone</label>
          <input name="phone" placeholder="Phone (10 digits)" type="tel" maxLength="10" pattern="[0-9]{10}" inputMode="numeric" value={formData.phone} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Address</label>
          <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Blood Group</label>
          <input name="bloodGroup" placeholder="Blood Group" value={formData.bloodGroup} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Allergies</label>
          <input name="allergies" placeholder="Allergies" value={formData.allergies} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Chronic Diseases</label>
          <input name="chronicDiseases" placeholder="Chronic Diseases" value={formData.chronicDiseases} onChange={handleChange} className={styles.input} />
        </div>

        <div className={styles.formGroup}>
          <label>Emergency Contact Phone</label>
          <input name="emergencyContactPhone" placeholder="Emergency Contact Phone (10 digits)" type="tel" maxLength="10" pattern="[0-9]{10}" inputMode="numeric" value={formData.emergencyContactPhone} onChange={handleChange} className={styles.input} />
        </div>

        <button type="submit" className={styles.submitButton}>Add Patient</button>
      </form>
    </div>
  );
};

export default AddPatient;