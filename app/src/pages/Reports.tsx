import { useState } from "react";

export default function Reports() {
  const [patientEmail, setPatientEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);

const handleUpload = async () => {
  if (!file) {
    alert("Select a file");
    return;
  }

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const formData = new FormData();

  formData.append("report", file);
  formData.append("patientEmail", patientEmail);
  formData.append(
    "doctorEmail",
    user.email
  );

  const response = await fetch(
    "http://localhost:5000/upload-report",
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  alert(data.message);

  setPatientEmail("");
  setFile(null);
};

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Upload Report
      </h1>

      <input
        type="email"
        placeholder="Patient Email"
        value={patientEmail}
        onChange={(e) =>
          setPatientEmail(e.target.value)
        }
        className="border p-2 w-full mb-4"
      />

      <input
        type="file"
        onChange={(e) =>
          setFile(e.target.files?.[0] || null)
        }
        className="mb-4"
      />

      <button
        onClick={handleUpload}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Upload Report
      </button>
    </div>
  );
}