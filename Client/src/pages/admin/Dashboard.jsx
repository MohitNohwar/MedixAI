import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import {
  createDoctor,
  createNurse,
  getAllUsers,
  assignNurseToDoctor,
  syncNurseProfiles,
} from "../../api/adminApi";
import styles from "./Dashboard.module.css";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [doctorForm, setDoctorForm] = useState({
    name: "",
    email: "",
    password: "",
    specialization: "",
    department: "",
    hospitalName: "MediX Hospital",
  });

  const [nurseForm, setNurseForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    shiftTiming: "",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    nurseUserId: "",
    doctorUserId: "",
  });

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDoctorChange = (e) => {
    setDoctorForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleNurseChange = (e) => {
    setNurseForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAssignmentChange = (e) => {
    setAssignmentForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const data = await createDoctor(doctorForm);
      setMessage(data.message);
      setDoctorForm({
        name: "",
        email: "",
        password: "",
        specialization: "",
        department: "",
        hospitalName: "MediX Hospital",
      });
      fetchUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create doctor");
    }
  };

  const handleCreateNurse = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const data = await createNurse(nurseForm);
      setMessage(data.message);
      setNurseForm({
        name: "",
        email: "",
        password: "",
        department: "",
        shiftTiming: "",
      });
      fetchUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create nurse");
    }
  };

  const handleAssignNurse = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const data = await assignNurseToDoctor(assignmentForm);
      setMessage(data.message);
      setAssignmentForm({
        nurseUserId: "",
        doctorUserId: "",
      });
      fetchUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to assign nurse");
    }
  };

  const handleSyncNurseProfiles = async () => {
    setMessage("");
    setError("");

    try {
      const data = await syncNurseProfiles();
      setMessage(data.message);
      fetchUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to sync nurse profiles");
    }
  };

  const doctors = users.filter((u) => u.role === "doctor");
  const nurses = users.filter((u) => u.role === "nurse");

  return (
    <div className="page-shell">
      <div className={styles.dashboard}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Administration</p>
            <h1>MediX Control Center</h1>
            <p>Manage clinical staff, assignments, and role workflows.</p>
          </div>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Logout
          </button>
        </header>

        {message && <p className="ui-alert success">{message}</p>}
        {error && <p className="ui-alert error">{error}</p>}

        <section className={styles.sectionCard}>
          <div className="section-title">
            <h2>Maintenance</h2>
          </div>
          <p className={styles.helperLine}>Use this when nurses are not visible in assignment dropdowns.</p>
          <button onClick={handleSyncNurseProfiles} className="ui-button alt" type="button">
            Sync Nurse Profiles
          </button>
        </section>

        <div className={styles.formGrid}>
          <section className={styles.sectionCard}>
            <div className="section-title">
              <h2>Create Doctor</h2>
            </div>
            <form onSubmit={handleCreateDoctor} className="ui-form-grid">
              <div className="ui-field">
                <label className="ui-label">Name</label>
                <input className="ui-input" name="name" value={doctorForm.name} onChange={handleDoctorChange} placeholder="Doctor name" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Email</label>
                <input className="ui-input" name="email" value={doctorForm.email} onChange={handleDoctorChange} placeholder="doctor@hospital.com" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Password</label>
                <input className="ui-input" name="password" value={doctorForm.password} onChange={handleDoctorChange} placeholder="Temporary password" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Specialization</label>
                <input className="ui-input" name="specialization" value={doctorForm.specialization} onChange={handleDoctorChange} placeholder="Cardiology" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Department</label>
                <input className="ui-input" name="department" value={doctorForm.department} onChange={handleDoctorChange} placeholder="General Medicine" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Hospital Name</label>
                <input className="ui-input" name="hospitalName" value={doctorForm.hospitalName} onChange={handleDoctorChange} placeholder="Hospital" required />
              </div>
              <button type="submit" className="ui-button">Create Doctor</button>
            </form>
          </section>

          <section className={styles.sectionCard}>
            <div className="section-title">
              <h2>Create Nurse</h2>
            </div>
            <form onSubmit={handleCreateNurse} className="ui-form-grid">
              <div className="ui-field">
                <label className="ui-label">Name</label>
                <input className="ui-input" name="name" value={nurseForm.name} onChange={handleNurseChange} placeholder="Nurse name" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Email</label>
                <input className="ui-input" name="email" value={nurseForm.email} onChange={handleNurseChange} placeholder="nurse@hospital.com" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Password</label>
                <input className="ui-input" name="password" value={nurseForm.password} onChange={handleNurseChange} placeholder="Temporary password" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Department</label>
                <input className="ui-input" name="department" value={nurseForm.department} onChange={handleNurseChange} placeholder="Emergency" required />
              </div>
              <div className="ui-field">
                <label className="ui-label">Shift Timing</label>
                <input className="ui-input" name="shiftTiming" value={nurseForm.shiftTiming} onChange={handleNurseChange} placeholder="08:00 - 16:00" required />
              </div>
              <button type="submit" className="ui-button">Create Nurse</button>
            </form>
          </section>
        </div>

        <section className={styles.sectionCard}>
          <div className="section-title">
            <h2>Assign Nurse to Doctor</h2>
          </div>
          <form onSubmit={handleAssignNurse} className="ui-form-grid">
            <div className="ui-field">
              <label className="ui-label">Nurse</label>
              <select name="nurseUserId" value={assignmentForm.nurseUserId} onChange={handleAssignmentChange} className="ui-select" required>
                <option value="">Select nurse</option>
                {nurses.map((n) => (
                  <option key={n._id} value={n._id}>{n.name}</option>
                ))}
              </select>
            </div>
            <div className="ui-field">
              <label className="ui-label">Doctor</label>
              <select name="doctorUserId" value={assignmentForm.doctorUserId} onChange={handleAssignmentChange} className="ui-select" required>
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>{d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>
            <button type="submit" className="ui-button">Assign Nurse</button>
          </form>
        </section>

        <section className={styles.sectionCard}>
          <div className="section-title">
            <h2>Users Directory</h2>
            <span className="ui-chip">{users.length} total users</span>
          </div>
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Assignment</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td><span className="ui-chip">{u.role}</span></td>
                    <td>{u.email}</td>
                    <td>{u.role === "nurse" && u.assignedDoctor ? `Dr. ${u.assignedDoctor.name}` : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
