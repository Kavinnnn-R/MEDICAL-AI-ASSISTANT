import { useEffect, useState } from "react";
import AudioRecorder from "./components/recorder/AudioRecorder";
import History from "./pages/History";
import Login from "./pages/Login";
import PatientRegistration from "./pages/PatientRegistration";
import PatientSearch from "./pages/PatientSearch";
import PatientTimeline from "./pages/PatientTimeline";
import { useAuth } from "./context/AuthContext";

const API_BASE_URL = "http://localhost:5000";

function App() {
  const [page, setPage] = useState("record");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);

  const { currentUser, logout } = useAuth();

  const doctorId = currentUser
    ? "DOC_" + currentUser.uid.slice(0, 8).toUpperCase()
    : "";

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("doctorId", doctorId);
      localStorage.setItem("doctorEmail", currentUser.email);
      fetchDoctorProfile();
    }
  }, [currentUser, doctorId]);

  const fetchDoctorProfile = async () => {
    try {
      const res = await fetch(API_BASE_URL + "/api/doctors/" + doctorId);
      const data = await res.json();

      if (data.success) {
        setDoctorProfile(data.doctor);
        localStorage.setItem("doctorName", data.doctor.doctor_name);
      }
    } catch (err) {
      console.error("Doctor profile fetch failed:", err);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem("doctorId");
    localStorage.removeItem("doctorEmail");
    localStorage.removeItem("doctorName");
    setSelectedPatient(null);
    setDoctorProfile(null);
    await logout();
  };

  const navButtonStyle = (active) => ({
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: active ? "#1976D2" : "#ddd",
    color: active ? "white" : "#333",
    cursor: "pointer",
    fontWeight: "bold",
  });

  if (!currentUser) {
    return <Login />;
  }

  return (
    <div style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          gap: "20px",
        }}
      >
        <div>
          <h1 style={{ marginBottom: "4px" }}>AI Medical Voice Assistant</h1>

          <p style={{ margin: 0, color: "#666" }}>
            Logged in as: {currentUser.email}
          </p>

          <p
            style={{
              margin: "4px 0 0",
              color: "#1976D2",
              fontWeight: "bold",
            }}
          >
            Doctor ID: {doctorId}
          </p>

          {doctorProfile && (
            <div
              style={{
                marginTop: "8px",
                padding: "10px",
                background: "#E3F2FD",
                borderRadius: "8px",
                border: "1px solid #90CAF9",
                maxWidth: "520px",
              }}
            >
              <strong>{doctorProfile.doctor_name}</strong>
              <p style={{ margin: "4px 0 0" }}>
                {doctorProfile.specialization} | {doctorProfile.hospital}
              </p>
              <p style={{ margin: "4px 0 0", color: "#555" }}>
                {doctorProfile.qualification} | {doctorProfile.phone}
              </p>
            </div>
          )}

          {selectedPatient && (
            <p
              style={{
                margin: "8px 0 0",
                color: "#2E7D32",
                fontWeight: "bold",
              }}
            >
              Selected Patient: {selectedPatient.patient_name} |{" "}
              {selectedPatient.patient_id}
            </p>
          )}
        </div>

        <button
          onClick={handleLogout}
          style={{
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            backgroundColor: "#D32F2F",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => setPage("record")}
          style={navButtonStyle(page === "record")}
        >
          New Consultation
        </button>

        <button
          onClick={() => setPage("patient")}
          style={navButtonStyle(page === "patient")}
        >
          Patient Registration
        </button>

        <button
          onClick={() => setPage("patientSearch")}
          style={navButtonStyle(page === "patientSearch")}
        >
          Patient Search
        </button>

        <button
          onClick={() => setPage("patientTimeline")}
          style={navButtonStyle(page === "patientTimeline")}
        >
          Patient Timeline
        </button>

        <button
          onClick={() => setPage("history")}
          style={navButtonStyle(page === "history")}
        >
          History
        </button>
      </div>

      {page === "record" && (
        <AudioRecorder
          doctorId={doctorId}
          doctorEmail={currentUser.email}
          selectedPatient={selectedPatient}
          onUploadComplete={(data) => console.log(data)}
        />
      )}

      {page === "patient" && <PatientRegistration doctorId={doctorId} />}

      {page === "patientSearch" && (
        <PatientSearch
          onSelectPatient={(patient) => {
            setSelectedPatient(patient);
            setPage("record");
          }}
        />
      )}

      {page === "patientTimeline" && (
        <PatientTimeline patient={selectedPatient} />
      )}

      {page === "history" && <History doctorId={doctorId} />}
    </div>
  );
}

export default App;