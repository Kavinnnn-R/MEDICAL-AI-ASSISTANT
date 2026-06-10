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

  const getLastVisit = () => {
    if (consultations.length === 0) return "No visits yet";
    return formatDate(consultations[0].created_at);
  };

  const getShortSummary = (summary) => {
    if (!summary) return "No summary available";

    const lines = summary
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const symptomLine = lines.find((line) =>
      line.toLowerCase().includes("headache") ||
      line.toLowerCase().includes("fever") ||
      line.toLowerCase().includes("pain") ||
      line.toLowerCase().includes("cough") ||
      line.toLowerCase().includes("cold")
    );

    return symptomLine || lines[0] || "Medical consultation";
  };

  if (!patient) {
    return (
      <div style={{ maxWidth: "850px", margin: "0 auto" }}>
        <h2>Patient Timeline</h2>
        <div
          style={{
            background: "#FFF8E1",
            border: "1px solid #FFCC80",
            borderRadius: "12px",
            padding: "16px",
          }}
        >
          Please select a patient first from Patient Search.
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "950px", margin: "0 auto" }}>
      <h2>Patient EMR Timeline</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr",
          gap: "14px",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            background: "#E8F5E9",
            border: "1px solid #A5D6A7",
            borderRadius: "12px",
            padding: "16px",
          }}
        >
          <h3 style={{ marginTop: 0 }}>{patient.patient_name}</h3>
          <p><strong>Patient ID:</strong> {patient.patient_id}</p>
          <p><strong>Age:</strong> {patient.age}</p>
          <p><strong>Gender:</strong> {patient.gender}</p>
          <p><strong>Phone:</strong> {patient.phone}</p>
        </div>

        <div style={statCardStyle}>
          <h3 style={{ margin: 0 }}>{consultations.length}</h3>
          <p style={{ margin: "8px 0 0", color: "#666" }}>Total Visits</p>
        </div>

        <div style={statCardStyle}>
          <h4 style={{ margin: 0 }}>{getLastVisit()}</h4>
          <p style={{ margin: "8px 0 0", color: "#666" }}>Last Visit</p>
        </div>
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
        <div
          style={{
            background: "#FAFAFA",
            border: "1px solid #ddd",
            padding: "16px",
            borderRadius: "10px",
          }}
        >
          No previous consultations found for this patient.
        </div>
      )}

      {consultations.map((item, index) => {
        const isOpen = selectedId === item.consultation_id;
        const visitNumber = consultations.length - index;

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
              <div style={{ width: "100%" }}>
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      gap: "12px",
      flexWrap: "wrap",
    }}
  >
    <strong>Visit #{visitNumber}</strong>
    <strong>{formatDate(item.created_at)}</strong>
  </div>

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: "10px",
      marginTop: "12px",
      fontSize: "14px",
    }}
  >
    <div>
      <strong>Chief Complaint:</strong>
      <p style={{ margin: "4px 0 0", color: "#555" }}>
        {getShortSummary(item.summary)}
      </p>
    </div>

    <div>
      <strong>Status:</strong>
      <p style={{ margin: "4px 0 0", color: "#2E7D32", fontWeight: "bold" }}>
        Completed
      </p>
    </div>

    <div>
      <strong>Doctor:</strong>
      <p style={{ margin: "4px 0 0", color: "#555" }}>
        {item.doctor_name || item.doctor_id || "Doctor"}
      </p>
    </div>

    <div>
      <strong>Actions:</strong>
      <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            downloadPdf(item.consultation_id);
          }}
          style={{
            padding: "6px 10px",
            border: "none",
            borderRadius: "6px",
            backgroundColor: "#2E7D32",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          📄 PDF
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(isOpen ? null : item.consultation_id);
          }}
          style={{
            padding: "6px 10px",
            border: "none",
            borderRadius: "6px",
            backgroundColor: "#1976D2",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          📝 Report
        </button>
      </div>
    </div>
  </div>

  <p
    style={{
      margin: "10px 0 0",
      color: "#777",
      fontSize: "12px",
    }}
  >
    Consultation ID: {item.consultation_id}
  </p>
</div>

              <span style={{ fontSize: "18px" }}>{isOpen ? "▲" : "▼"}</span>
            </div>

            {isOpen && (
              <div style={{ padding: "16px" }}>
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginBottom: "14px",
                  }}
                >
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
                    }}
                  >
                    Download PDF
                  </button>
                </div>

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
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const statCardStyle = {
  background: "#F3F8FF",
  border: "1px solid #BBDEFB",
  borderRadius: "12px",
  padding: "16px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

const boxStyle = {
  whiteSpace: "pre-wrap",
  fontFamily: "inherit",
  background: "#FAFAFA",
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
};