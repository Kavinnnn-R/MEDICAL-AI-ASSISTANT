import { useEffect, useState } from "react";

const API_BASE_URL = "http://localhost:5000";

export default function PatientSearch({ onSelectPatient }) {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchAllPatients = async () => {
    try {
      const res = await fetch(API_BASE_URL + "/api/patients");
      const data = await res.json();

      if (data.success) {
        setPatients(data.patients);
        setMessage(data.patients.length === 0 ? "No registered patients yet" : "");
      }
    } catch {
      setMessage("Failed to load patients");
    }
  };

  const searchPatient = async () => {
    if (!query.trim()) {
      fetchAllPatients();
      return;
    }

    try {
      const res = await fetch(
        API_BASE_URL + "/api/patients/search?q=" + encodeURIComponent(query)
      );
      const data = await res.json();

      if (data.success) {
        setPatients(data.patients);
        setMessage(data.patients.length === 0 ? "No patient found" : "");
      }
    } catch {
      setMessage("Search failed");
    }
  };

  useEffect(() => {
    fetchAllPatients();
  }, []);

  return (
    <div style={{ maxWidth: "850px", margin: "0 auto" }}>
      <h2>Patient Search</h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patient by ID, name, or phone"
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ddd",
          }}
        />

        <button onClick={searchPatient} title="Search" style={iconButton}>
          🔍
        </button>

        <button onClick={fetchAllPatients} title="Show all patients" style={greenButton}>
          👥
        </button>
      </div>

      {message && <p>{message}</p>}

      {patients.map((patient) => {
        const isOpen = selectedId === patient.patient_id;

        return (
          <div
            key={patient.patient_id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "10px",
              marginBottom: "12px",
              background: "#fff",
              overflow: "hidden",
            }}
          >
            <div
              onClick={() =>
                setSelectedId(isOpen ? null : patient.patient_id)
              }
              style={{
                padding: "14px 16px",
                backgroundColor: isOpen ? "#E3F2FD" : "#F7F7F7",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong>{patient.patient_name}</strong>
              <span>{isOpen ? "▲" : "▼"}</span>
            </div>

            {isOpen && (
              <div style={{ padding: "16px", background: "#fafafa" }}>
                <p><strong>Patient ID:</strong> {patient.patient_id}</p>
                <p><strong>Age:</strong> {patient.age}</p>
                <p><strong>Gender:</strong> {patient.gender}</p>
                <p><strong>Phone:</strong> {patient.phone}</p>

                <button
                  onClick={() => onSelectPatient(patient)}
                  style={{
                    padding: "10px 16px",
                    border: "none",
                    borderRadius: "8px",
                    backgroundColor: "#1976D2",
                    color: "white",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Select Patient
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const iconButton = {
  padding: "12px 18px",
  border: "none",
  borderRadius: "8px",
  backgroundColor: "#1976D2",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
  fontSize: "18px",
};

const greenButton = {
  ...iconButton,
  backgroundColor: "#2E7D32",
};