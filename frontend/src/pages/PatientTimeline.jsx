import { useEffect, useState } from "react";

const API_BASE_URL = "http://localhost:5000";

export default function PatientTimeline({ patient }) {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const fetchPatientConsultations = async () => {
    if (!patient?.patient_id) return;

    try {
      setLoading(true);

      const res = await fetch(
        API_BASE_URL + "/api/patients/" + patient.patient_id + "/consultations"
      );

      const data = await res.json();

      if (data.success) {
        setConsultations(data.consultations);
      }
    } catch (err) {
      console.error("Failed to fetch patient consultations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientConsultations();
  }, [patient]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Unknown Date";

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) return dateValue;

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const downloadPdf = (consultationId) => {
    window.open(API_BASE_URL + "/api/report/pdf/" + consultationId, "_blank");
  };

  if (!patient) {
    return (
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h2>Patient Timeline</h2>
        <p>Please select a patient first.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto" }}>
      <h2>Patient Timeline</h2>

      <div
        style={{
          background: "#E8F5E9",
          border: "1px solid #A5D6A7",
          borderRadius: "12px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>{patient.patient_name}</h3>
        <p><strong>Patient ID:</strong> {patient.patient_id}</p>
        <p><strong>Age:</strong> {patient.age}</p>
        <p><strong>Gender:</strong> {patient.gender}</p>
        <p><strong>Phone:</strong> {patient.phone}</p>
      </div>

      <button
        onClick={fetchPatientConsultations}
        style={{
          padding: "10px 16px",
          border: "none",
          borderRadius: "8px",
          backgroundColor: "#1976D2",
          color: "white",
          fontWeight: "bold",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
        Refresh Visits
      </button>

      {loading && <p>Loading previous consultations...</p>}

      {!loading && consultations.length === 0 && (
        <p>No previous consultations found for this patient.</p>
      )}

      {consultations.map((item, index) => {
        const isOpen = selectedId === item.consultation_id;

        return (
          <div
            key={item.consultation_id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "10px",
              marginBottom: "14px",
              background: "#fff",
              overflow: "hidden",
            }}
          >
            <div
              onClick={() =>
                setSelectedId(isOpen ? null : item.consultation_id)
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
              <div>
                <strong>
                  Visit {consultations.length - index} | {formatDate(item.created_at)}
                </strong>
                <p style={{ margin: "4px 0 0", color: "#666", fontSize: "12px" }}>
                  Doctor ID: {item.doctor_id} | Consultation ID: {item.consultation_id}
                </p>
              </div>

              <span>{isOpen ? "▲" : "▼"}</span>
            </div>

            {isOpen && (
              <div style={{ padding: "16px" }}>
                <h4>Medical Summary</h4>
                <pre style={boxStyle}>{item.summary}</pre>

                <h4>Doctor-Patient Dialogue</h4>
                <pre style={boxStyle}>{item.diarized}</pre>

                <h4>Raw Transcript</h4>
                <pre style={boxStyle}>{item.transcript}</pre>

                <h4>Full Report</h4>
                <pre
                  style={{
                    ...boxStyle,
                    maxHeight: "320px",
                    overflowY: "auto",
                  }}
                >
                  {item.report}
                </pre>

                <button
                  onClick={() => downloadPdf(item.consultation_id)}
                  style={{
                    padding: "10px 16px",
                    border: "none",
                    borderRadius: "8px",
                    backgroundColor: "#2E7D32",
                    color: "white",
                    fontWeight: "bold",
                    cursor: "pointer",
                    marginTop: "10px",
                  }}
                >
                  Download PDF
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const boxStyle = {
  whiteSpace: "pre-wrap",
  fontFamily: "inherit",
  background: "#FAFAFA",
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
};