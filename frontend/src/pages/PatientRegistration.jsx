import { useState } from "react";

const API_BASE_URL = "http://localhost:5000";

export default function PatientRegistration({ doctorId }) {
  const [form, setForm] = useState({
    patient_name: "",
    age: "",
    gender: "",
    phone: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const registerPatient = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE_URL}/api/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          created_by: doctorId,
        }),
      });

      const data = await res.json();

      setMessage(data.message || "Patient registered");

      if (data.success) {
        setForm({
          patient_name: "",
          age: "",
          gender: "",
          phone: "",
        });
      }
    } catch (err) {
      setMessage("Registration failed");
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "0 auto" }}>
      <h2>👤 Patient Registration</h2>

      <form onSubmit={registerPatient}>
        <input
          name="patient_name"
          placeholder="Patient Name"
          value={form.patient_name}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          name="age"
          placeholder="Age"
          value={form.age}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          required
          style={inputStyle}
        >
          <option value="">Select Gender</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>

        <input
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <button type="submit" style={buttonStyle}>
          Register Patient
        </button>
      </form>

      {message && (
        <p style={{ marginTop: "15px", color: "green" }}>
          {message}
        </p>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
};

const buttonStyle = {
  padding: "12px 20px",
  border: "none",
  borderRadius: "8px",
  backgroundColor: "#1976D2",
  color: "white",
  cursor: "pointer",
  fontWeight: "bold",
};