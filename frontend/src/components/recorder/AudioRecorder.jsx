import { useState, useRef } from "react";

export default function AudioRecorder({ onUploadComplete }) {
  const [status, setStatus]         = useState("idle");
  const [elapsed, setElapsed]       = useState(0);
  const [recordings, setRecordings] = useState([]);
  const [transcript, setTranscript] = useState("");
  const [diarized, setDiarized]     = useState("");

  const mediaRecorderRef = useRef(null);
  const chunksRef        = useRef([]);
  const streamRef        = useRef(null);
  const timerRef         = useRef(null);

  const [consultationId, setConsultationId] = useState("");
  const [report, setReport] = useState("");

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      setTranscript("");
      setDiarized("");

      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = handleStop;
      recorder.start(1000);

      setStatus("recording");
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } catch (err) {
      alert("Microphone access denied. Please allow microphone permission.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    clearInterval(timerRef.current);
  };

  const handleStop = async () => {
    const blob     = new Blob(chunksRef.current, { type: "audio/webm" });
    const filename = `consultation_${Date.now()}.webm`;
    const url      = URL.createObjectURL(blob);
    const duration = elapsed;

    setRecordings((prev) => [{ filename, url, blob, duration }, ...prev]);
    setStatus("uploading");

    const consultationId = await uploadAudio(blob, filename);
    if (consultationId) {
      setStatus("transcribing");
      pollResult(consultationId);
    }
  };

  const uploadAudio = async (blob, filename) => {
    const formData = new FormData();
    formData.append("audio",      blob, filename);
    formData.append("doctor_id",  "DOC_001");
    formData.append("patient_id", "PAT_001");

    try {
      const res  = await fetch("http://localhost:5000/api/transcribe", {
        method: "POST",
        body:   formData,
      });

      const data = await res.json();
      setConsultationId(data.consultation_id);
      return data.consultation_id;

    } catch (err) {
      console.error("Upload failed:", err);
      setStatus("error");
      return null;
    }
  };

  const pollResult = (consultationId) => {
    const interval = setInterval(async () => {
      try {
        const res  = await fetch(`http://localhost:5000/api/result/${consultationId}`);
        const data = await res.json();

        if (data.status === "done") {
            clearInterval(interval);

            setTranscript(data.result.transcript);
            setDiarized(data.result.diarized);

            setReport(data.result.report || "");

            setStatus("done");

            onUploadComplete?.(data.result);
        }

      } catch (err) {
        clearInterval(interval);
        setStatus("error");
      }
    }, 2000);
  };

  return (
    <div style={{ maxWidth: "680px", margin: "0 auto", padding: "24px" }}>
      <h2 style={{ marginBottom: "16px" }}>Consultation Recorder</h2>

      {/* Status Box */}
      <div style={{
        border: "1px solid #ddd", borderRadius: "10px", padding: "20px",
        marginBottom: "16px", minHeight: "80px",
        display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        {status === "idle" &&
          <p style={{ color: "#888", margin: 0 }}>Press Start to begin recording</p>}
        {status === "recording" &&
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "red", fontWeight: "bold", margin: 0 }}>● Recording...</p>
            <p style={{ fontFamily: "monospace", fontSize: "28px", margin: "8px 0 0" }}>
              {fmt(elapsed)}
            </p>
          </div>}
        {status === "uploading" &&
          <p style={{ color: "#2196F3", margin: 0 }}>⏳ Uploading audio...</p>}
        {status === "transcribing" &&
          <p style={{ color: "#FF9800", margin: 0 }}>🔄 Transcribing with Whisper AI...</p>}
        {status === "done" &&
          <p style={{ color: "green", margin: 0 }}>✅ Transcription complete!</p>}
        {status === "error" &&
          <p style={{ color: "red", margin: 0 }}>❌ Something went wrong.</p>}
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
        {status !== "recording" ? (
          <button
            onClick={startRecording}
            disabled={status === "uploading" || status === "transcribing"}
            style={{
              flex: 1, padding: "12px", backgroundColor: "#e53935",
              color: "white", border: "none", borderRadius: "8px",
              fontSize: "15px", cursor: "pointer"
            }}
          >
            🎙 Start Recording
          </button>
        ) : (
          <button
            onClick={stopRecording}
            style={{
              flex: 1, padding: "12px", backgroundColor: "#333",
              color: "white", border: "none", borderRadius: "8px",
              fontSize: "15px", cursor: "pointer"
            }}
          >
            ⏹ Stop Recording
          </button>
        )}
      </div>

      {/* Speaker Separated Transcript */}
      {diarized && (
        <div style={{ marginBottom: "24px" }}>
          <h3 style={{ fontSize: "15px", marginBottom: "12px" }}>
            🩺 Speaker Separated Transcript
          </h3>
          <div style={{
            border: "1px solid #ddd",
            borderRadius: "10px",
            overflow: "hidden"
          }}>
            {diarized.split("\n").filter(line => line.trim()).map((line, i) => {
              const isDoctor  = line.toLowerCase().startsWith("doctor");
              const isPatient = line.toLowerCase().startsWith("patient");
              const text      = line.replace(/^Doctor:/i, "").replace(/^Patient:/i, "").trim();

              return (
                <div key={i} style={{
                  display:         "flex",
                  alignItems:      "flex-start",
                  gap:             "12px",
                  padding:         "12px 16px",
                  backgroundColor: isDoctor ? "#E3F2FD" : isPatient ? "#E8F5E9" : "#fff",
                  borderBottom:    "1px solid #e0e0e0"
                }}>
                  {/* Speaker Label */}
                  <div style={{
                    minWidth:        "90px",
                    display:         "flex",
                    alignItems:      "center",
                    gap:             "6px",
                    fontWeight:      "600",
                    fontSize:        "13px",
                    color:           isDoctor ? "#1565C0" : "#2E7D32",
                    paddingTop:      "2px"
                  }}>
                    <span>{isDoctor ? "🩺" : isPatient ? "🤒" : ""}</span>
                    <span>{isDoctor ? "Doctor" : isPatient ? "Patient" : ""}</span>
                  </div>

                  {/* Divider */}
                  <div style={{
                    width:           "2px",
                    alignSelf:       "stretch",
                    backgroundColor: isDoctor ? "#90CAF9" : "#A5D6A7",
                    borderRadius:    "2px",
                    flexShrink:      0
                  }} />

                  {/* Speech Text */}
                  <p style={{
                    margin:      0,
                    fontSize:    "14px",
                    color:       "#333",
                    lineHeight:  "1.6",
                    flex:        1
                  }}>
                    {text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Raw Transcript */}
      {transcript && (
        <div style={{ marginBottom: "24px" }}>
          <h3 style={{ fontSize: "15px", marginBottom: "10px" }}>
            📝 Raw Transcript
          </h3>
          <div style={{
            background:   "#f9f9f9",
            border:       "1px solid #ddd",
            borderRadius: "8px",
            padding:      "16px"
          }}>
            <p style={{ margin: 0, lineHeight: "1.6", color: "#444" }}>{transcript}</p>
          </div>
        </div>
      )}

      {/* Medical Report */}
{report && (
  <div
    style={{
      marginBottom: "24px",
      border: "1px solid #ddd",
      borderRadius: "10px",
      padding: "16px",
      background: "#fafafa",
      whiteSpace: "pre-wrap"
    }}
  >
    <h3>📋 Medical Report</h3>

    <pre
      style={{
        margin: 0,
        fontFamily: "inherit",
        whiteSpace: "pre-wrap"
      }}
    >
      {report}
    </pre>
  </div>
)}

{/* Download PDF */}
{consultationId && (
  <div style={{ marginBottom: "20px" }}>
    <button
      onClick={() =>
        window.open(
          `http://localhost:5000/api/report/pdf/${consultationId}`,
          "_blank"
        )
      }
      style={{
        padding: "12px 20px",
        backgroundColor: "#1976D2",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold"
      }}
    >
      📄 Download Medical Report PDF
    </button>
  </div>
)}

      {/* Recordings List */}
      {recordings.length > 0 && (
        <div>
          <h3 style={{ fontSize: "14px", color: "#555", marginBottom: "10px" }}>
            Saved Recordings
          </h3>
          {recordings.map((r, i) => (
            <div key={i} style={{
              display:      "flex",
              alignItems:   "center",
              justifyContent: "space-between",
              padding:      "10px 0",
              borderBottom: "1px solid #eee"
            }}>
              <div>
                <p style={{ margin: 0, fontSize: "13px", fontWeight: "500" }}>
                  {r.filename}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#888" }}>
                  Duration: {fmt(r.duration)}
                </p>
              </div>
              <audio controls src={r.url} style={{ height: "32px" }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}