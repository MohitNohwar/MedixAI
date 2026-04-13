import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getAllPatients } from "../../api/patientApi";
import styles from "./Patients.module.css";

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await getAllPatients();
        setPatients(res?.data || []);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to fetch patients");
        setPatients([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return patients;
    }

    return patients.filter((patient) => {
      const name = patient.fullName?.toLowerCase() || "";
      const phone = String(patient.phone || "").toLowerCase();
      const doctor = patient.assignedDoctorId?.name?.toLowerCase() || "";
      return name.includes(normalized) || phone.includes(normalized) || doctor.includes(normalized);
    });
  }, [patients, query]);

  if (loading) {
    return (
      <div className="page-shell">
        <div className={styles.loadingPanel}>Loading patients...</div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1>Patients</h1>
            <p>Search and open patient records for consultations and documentation.</p>
          </div>
          <Link to="/patients/add" className="ui-button">
            Add New Patient
          </Link>
        </div>

        <section className={styles.toolbar}>
          <input
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by patient, doctor, or phone"
            type="text"
          />
          <span className="ui-chip">{filteredPatients.length} result(s)</span>
        </section>

        {error && <p className="ui-alert error">{error}</p>}

        {!filteredPatients.length ? (
          <div className={styles.emptyState}>
            <h3>No patients found</h3>
            <p>Try changing your search, or add a new patient record.</p>
          </div>
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Assigned Doctor</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient._id}>
                    <td>{patient.fullName}</td>
                    <td>{patient.age}</td>
                    <td>{patient.gender}</td>
                    <td>{patient.phone}</td>
                    <td>{patient.assignedDoctorId?.name || "N/A"}</td>
                    <td>
                      <Link to={`/patients/${patient._id}`} className={styles.detailsLink}>
                        Open Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Patients;
