import { useEffect, useState } from "react";

export default function PatientReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [scanReports, setScanReports] = useState<any[]>([]);

  useEffect(() => {
    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

 fetch(
  `http://localhost:5000/reports/${user.email}`
)
  .then((res) => res.json())
  .then((data) => {
    console.log("REPORTS:", data);
    setReports(data);
  });

  fetch(
  `http://localhost:5000/scan-reports/${user.id}`
)
  .then((res) => res.json())
  .then((data) => {
    setScanReports(data.reports || []);
  });
}, []);
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        My Reports
      </h1>

      {reports.map((report) => (
        <div
          key={report._id}
          className="border p-4 rounded mb-3 flex justify-between"
        >
          <div>
            <h3>{report.reportName}</h3>
          </div>

      <a
  href={`http://localhost:5000/download/${report.filePath}`}
  download
  className="bg-green-500 text-white px-4 py-2 rounded"
>
  Download
</a>
        </div>
      ))}

      <h1 className="text-2xl font-bold mt-10 mb-6">
  Face Scan History
</h1>

{scanReports.map((report) => (
  <div
    key={report._id}
    className="border p-4 rounded mb-3"
  >
    <p>
      ❤️ Heart Rate:
      <strong> {report.heartRate} BPM</strong>
    </p>

    <p>
      😌 Stress Level:
      <strong> {report.stressLevel}</strong>
    </p>

    <p>
      📷 Face Quality:
      <strong> {report.faceQuality}</strong>
    </p>

    <p className="text-gray-500">
      {new Date(report.createdAt)
        .toLocaleString()}
    </p>
  </div>
))}
    </div>
  );
}