import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import Chart from 'chart.js/auto';

import {
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronRight
} from "lucide-react";

export default function Dashboard() {
  const latestScan = JSON.parse(
    localStorage.getItem("latestScan") || "{}"
  );
  const navigate = useNavigate();
  const { user } = useAuth();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const barChartRef = useRef<HTMLCanvasElement>(null);
  const [stats, setStats] = useState({
    totalReports: 0,
    totalAppointments: 0,
    totalPatients: 0,
    totalScans: 0,
  });
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  const updateAppointmentStatus = async (
    id: string,
    status: string
  ) => {

    //console.log("Clicked:", id, status);

    const res = await fetch(
      `http://localhost:5000/appointment-status/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await res.json();

    //console.log("SERVER RESPONSE:", data);

    setAppointments((prev) =>
      prev.map((appt) =>
        appt._id === id
          ? { ...appt, status }
          : appt
      )
    );
  };

  const updateStatus = async (
    id: string,
    status: string
  ) => {

    await fetch(
      `http://localhost:5000/appointment-status/${id}`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          status,
        }),
      }
    );

    setAppointments(
      appointments.map((a) =>
        a._id === id
          ? { ...a, status }
          : a
      )
    );
  };

  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    fetch(
      `http://localhost:5000/patient-reports/${user?.email}`
    )
      .then((res) => res.json())
      .then((data) => {
        //console.log("REPORTS:", data);

        if (data.success) {
          setReports(data.reports);
        }
      });
  }, [user]);

  const criticalReports = reports.filter(
    (report) =>
      report.stressLevel === "High" ||
      report.heartRate > 100
  );

  const latestReport =
    reports.length > 0
      ? reports[reports.length - 1]
      : null;

  if (user?.role === "patient") {
    return (
      <div className="p-6">

        <h1 className="text-3xl font-bold mb-6">
          Welcome, {user?.name}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-xl font-bold">
              ❤️ Latest Scan
            </h2>

            <div className="mt-4">

              <p className="text-lg">
                Heart Rate:
                <span className="font-bold ml-2">
                  {latestScan.heartRate || "--"} BPM
                </span>
              </p>

              <p className="text-lg mt-2">
                Stress:
                <span className="font-bold ml-2">
                  {latestScan.stressLevel || "--"}
                </span>
              </p>

              <p className="text-lg mt-2">
                Face Quality:
                <span className="font-bold ml-2">
                  {latestScan.faceQuality || "--"}
                </span>
              </p>

            </div>

          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold">
              📅 My Appointments
            </h2>

            <p className="text-3xl mt-4">
              {appointments.length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold">
              📄 My Reports
            </h2>

            <p className="text-3xl mt-4">
              {reports.length}
            </p>
          </div>

        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">

          <button
            onClick={() => navigate("/face-scan")}
            className="bg-blue-500 text-white p-5 rounded-xl"
          >
            🤖 Start AI Scan
          </button>

          <button
            onClick={() => navigate("/book-appointment")}
            className="bg-green-500 text-white p-5 rounded-xl"
          >
            📅 Book Appointment
          </button>

        </div>

      </div>
    );
  }

  useEffect(() => {
    if (!chartRef.current) return;
    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Patients',
          data: [18, 22, 19, 25, 24, 15, 20],
          borderColor: '#06B6D4',
          backgroundColor: 'rgba(6, 182, 212, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#06B6D4',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { display: false },
          y: { display: false },
        },
      },
    });

    return () => chart.destroy();
  }, []);

  useEffect(() => {

    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    fetch(
      `http://localhost:5000/dashboard-stats/${user.email}`
    )
      .then((res) => res.json())
      .then((data) => {

        //console.log("DASHBOARD STATS:", data);
        //console.log("Patients:", data.totalPatients);
        //console.log("Reports:", data.totalReports);
        //console.log("Appointments:", data.totalAppointments);

        setStats({
          totalReports: data.totalReports || 0,
          totalAppointments: data.totalAppointments || 0,
          totalPatients: data.totalPatients || 0,
          totalScans: data.totalScans || 0,
        });

      });

  }, []);

  useEffect(() => {

    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    fetch(
      `http://localhost:5000/doctor-appointments/${user.email}`
    )
      .then((res) => res.json())
      .then((data) => {

        // console.log("APPOINTMENTS:", data);

        setAppointments(data);

      });

  }, []);




  useEffect(() => {

    fetch("http://localhost:5000/all-scan-reports")
      .then((res) => res.json())
      .then((data) => {

        //console.log("REPORTS:", data);

        setReports(data.reports || []);

      });

  }, []);

  useEffect(() => {

    fetch("http://localhost:5000/patients")
      .then((res) => res.json())
      .then((data) => {

        //console.log("PATIENTS:", data);

        if (data.success) {
          setPatients(data.patients);
        }

      });

  }, []);

  useEffect(() => {
    if (!barChartRef.current) return;
    const ctx = barChartRef.current.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        datasets: [{
          label: 'Minutes',
          data: [15, 22, 18, 20, 16],
          backgroundColor: '#06B6D4',
          borderRadius: 4,
          barThickness: 12,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { display: false },
          y: { display: false },
        },
      },
    });

    return () => chart.destroy();
  }, []);


  return (
    <div className="p-6 h-full overflow-auto">
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] font-ui">
          Welcome back, {user?.name?.split(' ')[0] || 'Doctor'}
        </h1>
        <p className="text-sm text-[#64748B] mt-1 font-ui">Here&apos;s what&apos;s happening with your patients today</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        {/* Left Column */}
        <div className="flex flex-col gap-4">
          {/* Face Detection Hero */}
          {/* <FaceDetection height={420} /> */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E2E8F0]">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-red-600">
                🚨 Critical Patient Alerts
              </h2>

              <span className="px-4 py-2 bg-red-100 text-red-500 rounded-full">
                {criticalReports.length} Alerts
              </span>
            </div>

            <div className="space-y-4">


              {criticalReports.length === 0 ? (

                <p className="text-gray-500">
                  No critical patients found.
                </p>

              ) : (

                criticalReports.map((report) => (

                  <div
                    key={report._id}
                    className="border-l-4 border-red-500 bg-red-50 p-4 rounded-lg"
                  >

                    <h3 className="font-bold text-red-700">
                      {report.userId?.name}
                    </h3>

                    <p className="text-sm text-gray-600">
                      Heart Rate: {latestScan.heartRate || "--"} BPM
                    </p>

                    <p className="text-sm text-gray-600">
                      Stress: {latestScan.stressLevel || "--"}
                    </p>

                  </div>

                ))

              )}

            </div>

          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Patients This Week */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider font-ui">Patients This Week</span>
            <div className="flex items-center gap-1 text-[#10B981]">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-xs font-bold font-ui">+12%</span>
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-bold text-[#1E293B] font-ui">{stats.totalAppointments}</span>
              <p className="text-xs text-[#94A3B8] mt-1 font-ui">Total consultations</p>
            </div>
            <div className="w-24 h-14">
              <canvas ref={chartRef} />
            </div>
          </div>
        </div>

        {/* Avg Consultation */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider font-ui">Avg. Consultation</span>
            <div className="flex items-center gap-1 text-[#F97316]">
              <TrendingDown className="w-3.5 h-3.5" />
              <span className="text-xs font-bold font-ui">-3 min</span>
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-3xl font-bold">
                {stats.totalScans}
              </span>

              <span className="text-sm ml-1">
                scans
              </span>
              <p className="text-xs text-[#94A3B8] mt-1 font-ui">
                Face scans completed
              </p>
            </div>
            <div className="w-24 h-14">
              <canvas ref={barChartRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Patients',
            icon: '👥',
            path: '/patients',
            color: 'from-[#06B6D4] to-[#0F766E]'
          },

          {
            label: 'Video Call',
            icon: '📹',
            path: '/video-call',
            color: 'from-[#8B5CF6] to-[#6D28D9]'
          },

          {
            label: 'Appointments',
            icon: '📅',
            path: '/appointments',
            color: 'from-[#F97316] to-[#EA580C]'
          },

          {
            label: 'View Reports',
            icon: '📊',
            path: '/doctor-reports',
            color: 'from-[#10B981] to-[#059669]'
          }
        ].map(action => (
          <button
            key={action.path}
            onClick={() => navigate(action.path)}
            className={`bg-gradient-to-r ${action.color} text-white rounded-xl p-4 text-left hover:opacity-90 transition-opacity shadow-sm`}
          >
            <span className="text-2xl">{action.icon}</span>
            <p className="text-xs font-semibold mt-2 font-ui">{action.label}</p>
          </button>
        ))}
      </div>

      {/* Right Sidebar */}
      <div className="flex flex-col gap-4">

        {/* Recent Scan Reports */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">

          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#1E293B] font-ui">
              Recent Scan Reports
            </h3>

            <span className="px-2 py-0.5 bg-[#06B6D4] text-white text-xs font-bold rounded-full">
              {reports.length}
            </span>
          </div>

          <button
            onClick={() => navigate("/doctor-reports")}
            className="w-full mt-3 py-2 text-xs font-semibold text-[#06B6D4] hover:bg-[#F0F9FF] rounded-lg transition-colors"
          >
            View All Reports
          </button>

          <div className="space-y-3">

            {reports.slice(0, 3).map((report) => (

              <div
                key={report._id}
                className="border rounded-xl p-3"
              >

                <p className="font-semibold text-[#1E293B]">
                  {report.userId?.name}
                </p>

                <p className="text-xs text-gray-500">
                  {report.userId?.email}
                </p>

                <p className="text-sm mt-2">
                  ❤️ {report.heartRate} BPM
                </p>

                <p className="text-sm">
                  😌 {report.stressLevel}
                </p>

                <p className="text-sm">
                  📷 {report.faceQuality}
                </p>

              </div>

            ))}

          </div>

        </div>


        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">

          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#1E293B]">
              📅 Recent Appointments
            </h3>

            <span className="px-2 py-0.5 bg-cyan-500 text-white text-xs font-bold rounded-full">
              {appointments.length}
            </span>
          </div>

          <div className="space-y-3">

            {appointments
              .sort(
                (a, b) =>
                  new Date(b.date).getTime() -
                  new Date(a.date).getTime()
              )
              .slice(0, 3)
              .map((appointment) => (

                <div
                  key={appointment._id}
                  className="border rounded-xl p-3"
                >

                  <p className="font-semibold">
                    {appointment.patientEmail}
                  </p>

                  <p className="text-sm text-gray-500">
                    📅 {appointment.date}
                  </p>

                  <p className="text-sm text-gray-500">
                    ⏰ {appointment.time}
                  </p>

                  <p
                    className={`text-sm font-bold mt-2 ${appointment.status?.toLowerCase() === "confirmed"
                      ? "text-green-600"
                      : appointment.status?.toLowerCase() === "cancelled"
                        ? "text-red-600"
                        : "text-yellow-600"
                      }`}
                  >
                    Status: {appointment.status || "pending"}
                  </p>

                  <div className="flex gap-2 mt-3">

                    {appointment.status?.toLowerCase() === "pending" && (
                      <div className="flex gap-2 mt-3">

                        <button
                          onClick={() =>
                            updateAppointmentStatus(
                              appointment._id,
                              "Approved"
                            )
                          }
                          className="bg-green-500 text-white px-3 py-1 rounded-lg"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            updateAppointmentStatus(
                              appointment._id,
                              "Rejected"
                            )
                          }
                          className="bg-red-500 text-white px-3 py-1 rounded-lg"
                        >
                          Reject
                        </button>

                      </div>
                    )}

                  </div>

                </div>

              ))}

          </div>

        </div>

        {/* Patient Queue */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#1E293B] font-ui">Patient Queue</h3>
            <span className="px-2 py-0.5 bg-[#F97316] text-white text-xs font-bold rounded-full">
              {patients.length}
            </span>
          </div>
          <div className="space-y-2">
            {patients.slice(0, 5).map((patient, index) => (
              <button
                key={patient._id || patient.email || index}
                onClick={() => navigate('/patients')}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#F8FAFC] transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold">
                  {patient.name?.charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1E293B] truncate font-ui">
                    {patient.name}
                  </p>

                  <p className="text-[11px] text-[#94A3B8] font-ui">
                    {patient.email}
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#10B981]" />
                </div>
              </button>
            ))}
          </div>
          <button
            onClick={() => navigate('/patients')}
            className="w-full mt-3 py-2 text-xs font-semibold text-[#06B6D4] hover:bg-[#F0F9FF] rounded-lg transition-colors flex items-center justify-center gap-1 font-ui"
          >
            View All <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Mini Calendar */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#1E293B] font-ui">
              {new Date().toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <div className="flex gap-1">
              <button className="p-1 hover:bg-[#F8FAFC] rounded transition-colors">
                <ChevronRight className="w-4 h-4 text-[#94A3B8] rotate-180" />
              </button>
              <button className="p-1 hover:bg-[#F8FAFC] rounded transition-colors">
                <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i} className="text-[10px] font-semibold text-[#94A3B8] font-ui">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: 28 }, (_, i) => i + 1).map(day => {
              const isToday = day === new Date().getDate();
              const appointmentDays =
                appointments.map((a) =>
                  new Date(a.date).getDate()
                );

              const hasAppt =
                appointmentDays.includes(day);
              return (
                <div key={day} className="relative">
                  <button
                    className={`w-7 h-7 rounded-full text-xs font-semibold transition-colors font-ui ${isToday
                      ? 'bg-[#06B6D4] text-white'
                      : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                      }`}
                  >
                    {day}
                  </button>
                  {hasAppt && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#F97316]" />
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
            <p className="text-xs text-[#64748B] font-ui">
              <Calendar className="w-3 h-3 inline mr-1" />
              {appointments.length} total appointments
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border">

          <h3 className="text-lg font-bold mb-4">
            Today's Summary
          </h3>

          <div className="space-y-3">

            <div className="flex justify-between">
              <span>Total Patients</span>
              <span className="font-bold">
                {patients.length}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Total Reports</span>
              <span className="font-bold">
                {reports.length}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Appointments</span>
              <span className="font-bold">
                {appointments.length}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Critical Alerts</span>
              <span className="font-bold text-red-500">
                {criticalReports.length}
              </span>
            </div>
          </div> {/* Today's Summary End */}

        </div> {/* Right Sidebar End */}

      </div> {/* Main Grid End */}

    </div>
  );
}
