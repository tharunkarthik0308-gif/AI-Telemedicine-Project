import { useEffect, useState } from "react";

export default function DoctorReports() {

  const [reports, setReports] = useState<any[]>([]);

  const [search, setSearch] = useState("");

  const deleteReport = async (id: string) => {

  const confirmDelete = window.confirm(
    "Delete this report?"
  );

  if (!confirmDelete) return;

  try {

    const res = await fetch(
      `http://localhost:5000/delete-report/${id}`,
      {
        method: "DELETE",
      }
    );

    const data = await res.json();

    if (data.success) {

      setReports(
        reports.filter(
          (report) => report._id !== id
        )
      );

      alert("Report Deleted Successfully ✅");
    }

  } catch (error) {

    console.log(error);
    alert("Error deleting report ❌");

  }
};

  useEffect(() => {

    fetch("http://localhost:5000/all-scan-reports")
      .then((res) => res.json())
      .then((data) => {

        console.log(data);

        if (data.success) {
          setReports(data.reports);
        }
      });

  }, []);

  return (
  <div className="p-6">

    <h1 className="text-3xl font-bold mb-6">
      Patient Scan Reports
    </h1>
    <input
  type="text"
  placeholder="Search patient..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full p-3 border rounded-lg mb-6"
/>

    <div className="grid md:grid-cols-2 gap-4">

      {reports
  .filter((report) =>
    report.userId?.name
      ?.toLowerCase()
      .includes(search.toLowerCase())
  )
  .map((report) => (

        <div
          key={report._id}
          className="bg-white p-5 rounded-xl shadow border"
        >

          <h2 className="text-xl font-bold mb-2">
  👤 {report.userId?.name}
</h2>

<p className="text-gray-500 mb-3">
  📧 {report.userId?.email}
</p>

          <p>
            ❤️ Heart Rate:
            <b> {report.heartRate} BPM</b>
          </p>

          <p>
            😌 Stress Level:
            <b> {report.stressLevel}</b>
          </p>

          <p>
            📸 Face Quality:
            <b> {report.faceQuality}</b>
          </p>

          <p className="text-gray-500 mt-2">
            {new Date(
              report.createdAt
            ).toLocaleString()}
          </p>

          <button
  onClick={() => deleteReport(report._id)}
  className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg"
>
  Delete Report
</button>

        </div>

      ))}

    </div>

  </div>
);  
}