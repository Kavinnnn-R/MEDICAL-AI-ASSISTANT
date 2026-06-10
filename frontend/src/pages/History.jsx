import { useEffect, useState } from "react";

const API_BASE_URL = "http://localhost:5000";

export default function History({ doctorId }) {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const fetchConsultations = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        API_BASE_URL + "/api/consultations/doctor/" + doctorId
      );

      const data = await res.json();

      if (data.success) {
        setConsultations(data.consultations);
      }
    } catch (err) {
      console.error("Failed to fetch consultations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId) {
      fetchConsultations();
    }
  }, [doctorId]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Unknown Date";

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const toggleConsultation = (consultationId) => {
    setSelectedId((prev) => (prev === consultationId ? null : consultationId));
  };

  const downloadPdf = (consultationId) => {
    window.open(
      API_BASE_URL + "/api/report/pdf/" + consultationId,
      "_blank"
    );
  };

  return (
    <div style={{ marginTop: "30px" }}>
      <h2>Consultation History</h2>

      <button
        onClick={fetchConsultations}
        style={{
          padding: "10px 16px",
          marginBottom: "20px",
          border: "none",
          borderRadius: "8px",
          backgroundColor: "#1976D2",
          color: "white",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        Refresh History
      </button>

      {loading && <p>Loading consultations...</p>}

      {!loading && consultations.length === 0 && (
        <p>No consultations saved yet.</p>
      )}

      {consultations.map((item) => {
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
              onClick={() => toggleConsultation(item.consultation_id)}
              style={{
                padding: "14px 16px",
                backgroundColor: isOpen ? "#E3F2FD" : "#F7F7F7",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: isOpen ? "1px solid #ddd" : "none",
              }}
            >
              <div>
                <strong>
                  {formatDate(item.created_at)} |{" "}
                  {item.patient_name || "Unknown Patient"} |{" "}
                  {item.patient_id}
                </strong>

                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "12px",
                    color: "#666",
                  }}
                >
                  Doctor ID: {item.doctor_id} | Consultation ID:{" "}
                  {item.consultation_id}
                </p>
              </div>

              <span style={{ fontSize: "20px" }}>
                {isOpen ? "▲" : "▼"}
              </span>
            </div>

            {isOpen && (
              <div style={{ padding: "16px" }}>
                <h4>Patient Details</h4>

                <div
                  style={{
                    background: "#E8F5E9",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #A5D6A7",
                    marginBottom: "16px",
                  }}
                >
                  <p>
                    <strong>Name:</strong>{" "}
                    {item.patient_name || "Unknown Patient"}
                  </p>
                  <p>
                    <strong>Patient ID:</strong> {item.patient_id}
                  </p>
                  <p>
                    <strong>Phone:</strong>{" "}
                    {item.patient_phone || "Not available"}
                  </p>
                  <p>
                    <strong>Doctor ID:</strong> {item.doctor_id}
                  </p>
                </div>

                <h4>Medical Summary</h4>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "inherit",
                    background: "#F3F8FF",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                  }}
                >
                  {item.summary}
                </pre>

                <h4>Doctor-Patient Dialogue</h4>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "inherit",
                    background: "#FAFAFA",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                  }}
                >
                  {item.diarized}
                </pre>

                <h4>Raw Transcript</h4>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "inherit",
                    background: "#FAFAFA",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                  }}
                >
                  {item.transcript}
                </pre>

                <h4>Full Report</h4>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "inherit",
                    background: "#FAFAFA",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    maxHeight: "350px",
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
                    cursor: "pointer",
                    marginTop: "10px",
                    fontWeight: "bold",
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