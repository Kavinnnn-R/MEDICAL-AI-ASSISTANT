import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = "http://localhost:5000";

export default function Login() {
  const { login, register } = useAuth();

  const [isRegister, setIsRegister] = useState(false);

  const [doctorName, setDoctorName] = useState("");
  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [hospital, setHospital] = useState("");
  const [qualification, setQualification] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const saveDoctorProfile = async (user) => {
    const doctorId = "DOC_" + user.uid.slice(0, 8).toUpperCase();

    const res = await fetch(API_BASE_URL + "/api/doctors", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        doctor_id: doctorId,
        doctor_name: doctorName,
        email: user.email,
        phone,
        specialization,
        hospital,
        qualification,
      }),
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.error || "Doctor profile save failed");
    }

    localStorage.setItem("doctorId", doctorId);
    localStorage.setItem("doctorEmail", user.email);
    localStorage.setItem("doctorName", doctorName);

    return data.doctor;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        if (
          !doctorName.trim() ||
          !phone.trim() ||
          !specialization.trim() ||
          !hospital.trim() ||
          !qualification.trim()
        ) {
          throw new Error("Please fill all doctor profile fields.");
        }

        const userCredential = await register(email, password);
        await saveDoctorProfile(userCredential.user);
      } else {
        await login(email, password);
      }
    } catch (err) {
      console.log("Firebase/Auth Error:", err);
      setError(cleanFirebaseError(err.message));
    }

    setLoading(false);
  };

  const cleanFirebaseError = (message) => {
    if (message.includes("auth/email-already-in-use")) {
      return "This email is already registered. Please login instead.";
    }

    if (message.includes("auth/invalid-credential")) {
      return "Invalid email or password. Please check your details.";
    }

    if (message.includes("auth/weak-password")) {
      return "Password should be at least 6 characters.";
    }

    if (message.includes("auth/invalid-email")) {
      return "Please enter a valid email address.";
    }

    return message || "Authentication failed. Please try again.";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background:
          "linear-gradient(135deg, #E3F2FD 0%, #F8FBFF 45%, #E8F5E9 100%)",
        fontFamily:
          "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      }}
    >
      <div
        style={{
          flex: 1.2,
          padding: "60px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ maxWidth: "620px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 14px",
              borderRadius: "999px",
              backgroundColor: "#ffffffaa",
              border: "1px solid #DCEEFF",
              marginBottom: "28px",
              color: "#1565C0",
              fontWeight: "700",
              fontSize: "14px",
            }}
          >
            <span>🩺</span>
            <span>AI Powered Clinical Documentation</span>
          </div>

          <h1
            style={{
              fontSize: "48px",
              lineHeight: "1.08",
              margin: "0 0 20px",
              color: "#0D2B45",
              letterSpacing: "-1px",
            }}
          >
            Medical Voice Assistant for Smarter Consultations
          </h1>

          <p
            style={{
              fontSize: "18px",
              lineHeight: "1.7",
              color: "#405B73",
              marginBottom: "32px",
            }}
          >
            Record doctor-patient conversations, convert speech to text,
            generate medical summaries, create clinical reports, and download
            consultation PDFs securely.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "16px",
              maxWidth: "560px",
            }}
          >
            <FeatureCard
              icon="🎙"
              title="Voice Capture"
              text="Record live medical consultations."
            />
            <FeatureCard
              icon="🧠"
              title="AI Summary"
              text="Extract symptoms and diagnosis."
            />
            <FeatureCard
              icon="📋"
              title="Smart Reports"
              text="Generate clinical consultation reports."
            />
            <FeatureCard
              icon="📄"
              title="PDF Export"
              text="Download reports instantly."
            />
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 0.9,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "460px",
            backgroundColor: "#fff",
            borderRadius: "24px",
            padding: "34px",
            boxShadow: "0 30px 80px rgba(13, 43, 69, 0.18)",
            border: "1px solid #E5EEF7",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "26px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "18px",
                background:
                  "linear-gradient(135deg, #1976D2 0%, #2E7D32 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                color: "white",
                fontSize: "30px",
                boxShadow: "0 12px 24px rgba(25, 118, 210, 0.25)",
              }}
            >
              +
            </div>

            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "26px",
                color: "#0D2B45",
              }}
            >
              {isRegister ? "Create Doctor Account" : "Doctor Login"}
            </h2>

            <p style={{ margin: 0, color: "#6B7C8F", fontSize: "14px" }}>
              {isRegister
                ? "Register doctor profile and access the dashboard."
                : "Login to continue your consultation workflow."}
            </p>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: "#FFF1F1",
                border: "1px solid #FFCDD2",
                color: "#B71C1C",
                padding: "12px",
                borderRadius: "10px",
                fontSize: "14px",
                marginBottom: "18px",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <input
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="Doctor Name"
                  required
                  style={inputStyle}
                />

                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  required
                  style={inputStyle}
                />

                <input
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="Specialization"
                  required
                  style={inputStyle}
                />

                <input
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  placeholder="Hospital / Clinic Name"
                  required
                  style={inputStyle}
                />

                <input
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="Qualification"
                  required
                  style={inputStyle}
                />
              </>
            )}

            <input
              type="email"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              style={inputStyle}
            />

            <div style={{ position: "relative", marginBottom: "16px" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                required
                minLength="6"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                style={{
                  ...inputStyle,
                  marginBottom: 0,
                  paddingRight: "85px",
                }}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  color: "#1976D2",
                  cursor: "pointer",
                  fontWeight: "700",
                  fontSize: "13px",
                }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button
              disabled={loading}
              type="submit"
              style={{
                width: "100%",
                padding: "13px",
                border: "none",
                borderRadius: "12px",
                background:
                  "linear-gradient(135deg, #1976D2 0%, #1565C0 100%)",
                color: "white",
                fontWeight: "800",
                fontSize: "15px",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.75 : 1,
                boxShadow: "0 12px 24px rgba(25, 118, 210, 0.25)",
              }}
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Doctor Account"
                : "Login Securely"}
            </button>
          </form>

          <div
            style={{
              marginTop: "22px",
              padding: "14px",
              borderRadius: "12px",
              backgroundColor: "#F7FAFD",
              textAlign: "center",
              fontSize: "14px",
              color: "#52697D",
            }}
          >
            {isRegister ? "Already have an account?" : "New doctor?"}{" "}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              style={{
                border: "none",
                background: "none",
                color: "#1976D2",
                cursor: "pointer",
                fontWeight: "800",
              }}
            >
              {isRegister ? "Login here" : "Create account"}
            </button>
          </div>

          <p
            style={{
              marginTop: "22px",
              textAlign: "center",
              fontSize: "12px",
              color: "#91A1B2",
            }}
          >
            Secure access for medical documentation and consultation history.
          </p>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, text }) {
  return (
    <div
      style={{
        backgroundColor: "#ffffffcc",
        border: "1px solid #E3EEF8",
        borderRadius: "18px",
        padding: "18px",
        boxShadow: "0 12px 32px rgba(13, 43, 69, 0.08)",
      }}
    >
      <div style={{ fontSize: "26px", marginBottom: "10px" }}>{icon}</div>
      <h3 style={{ margin: "0 0 6px", color: "#0D2B45", fontSize: "16px" }}>
        {title}
      </h3>
      <p style={{ margin: 0, color: "#5D7285", fontSize: "13px" }}>{text}</p>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  marginBottom: "14px",
  border: "1px solid #CCD8E3",
  borderRadius: "12px",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  backgroundColor: "#FBFDFF",
};