import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Calendar, Clock, Video, XCircle, ChevronLeft, ChevronRight,
  MapPin, Plus
} from 'lucide-react';

interface Appointment {
  id: string;
  patientName: string;
  patientAvatar: string;
  doctorName: string;
  date: string;
  time: string;
  duration: string;
  type: 'video' | 'in-person';
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  notes: string;
  meetingLink?: string;
}


const timeSlots = [
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM',
];

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] =
    useState(new Date().toISOString().split("T")[0]);
  const [showBooking, setShowBooking] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [bookingForm, setBookingForm] = useState({
    patientName: '', patientEmail: '', date: '', time: '', type: 'video' as 'video' | 'in-person', notes: '',
  });

  useEffect(() => {
    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    fetch(
      `http://localhost:5000/doctor-appointments/${user.email}`
    )

      .then((res) => res.json())
      .then((data) => {
        console.log("APPOINTMENTS:", data);

        setAppointments(
          data.appointments || data
        );
      });
  }, []);

  const filtered = appointments.filter(a => {
    if (filterStatus === 'all') return true;
    return a.status === filterStatus;
  });

  const currentDate = new Date(selectedDate);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dates = Array.from(
    { length: daysInMonth },
    (_, i) => {
      const d = new Date(year, month, i + 1);
      return d.toISOString().split("T")[0];
    }
  );

  const dateLabels = dates.map((date) => {
    const d = new Date(date);

    return {
      day: d.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      number: d.getDate(),
    };
  });

  const getStatusStyle = (status: string) => {

    const currentStatus = status?.toLowerCase();

    switch (currentStatus) {

      case "confirmed":
        return {
          bg: "#F0FDF4",
          text: "#10B981",
          label: "Confirmed"
        };

      case "pending":
        return {
          bg: "#FFFBEB",
          text: "#F97316",
          label: "Pending"
        };

      case "completed":
        return {
          bg: "#F0F9FF",
          text: "#06B6D4",
          label: "Completed"
        };

      case "cancelled":
        return {
          bg: "#FEF2F2",
          text: "#EF4444",
          label: "Cancelled"
        };

      default:
        return {
          bg: "#F8FAFC",
          text: "#64748B",
          label: status
        };
    }
  };

  const handleBook = () => {
    if (!bookingForm.patientName || !bookingForm.date || !bookingForm.time) return;
    const newAppt: Appointment = {
      id: Date.now().toString(),
      patientName: bookingForm.patientName,
      patientAvatar: `/images/patient-${Math.floor(Math.random() * 8) + 1}.jpg`,
      doctorName: 'Dr. Sarah Chen',
      date: bookingForm.date,
      time: bookingForm.time,
      duration: '30 min',
      type: bookingForm.type,
      status: 'confirmed',
      notes: bookingForm.notes,
      meetingLink: bookingForm.type === 'video' ? `https://meet.aipulse.com/room/${Math.random().toString(36).substring(7)}` : undefined,
    };
    setAppointments([...appointments, newAppt]);
    setShowBooking(false);
    setBookingForm({ patientName: '', patientEmail: '', date: '', time: '', type: 'video', notes: '' });
  };

  const handleStatusChange = async (
    id: string,
    status: string
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5000/appointment-status/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        setAppointments((prev) =>
          prev.map((appt) =>
            (appt._id === id || appt.id === id)
              ? { ...appt, status }
              : appt
          )
        );
      }

      if (data.success) {
        alert("Appointment updated");

        setAppointments((prev: any) =>
          prev.map((appt: any) =>
            (appt._id || appt.id) === id
              ? { ...appt, status }
              : appt
          )
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const displayAppointments = filtered;

  const dayAppointments = displayAppointments;

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B] font-ui">Appointments</h1>
          <p className="text-sm text-[#64748B] mt-1 font-ui">Schedule and manage patient appointments</p>
        </div>
        <button
          onClick={() => setShowBooking(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#06B6D4] text-white rounded-xl text-sm font-semibold hover:bg-[#0891B2] transition-colors shadow-sm font-ui"
        >
          <Plus className="w-4 h-4" />
          Book Appointment
        </button>
      </div>

      {/* Date Selector */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setMonth(d.getMonth() - 1);
              setSelectedDate(d.toISOString().split("T")[0]);
            }}
            className="p-1.5 hover:bg-[#F8FAFC] rounded-lg transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-[#94A3B8]" />
          </button>
          {new Date(selectedDate).toLocaleDateString(
            "en-US",
            {
              month: "long",
              year: "numeric",
            }
          )}
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setMonth(d.getMonth() + 1);
              setSelectedDate(d.toISOString().split("T")[0]);
            }}
            className="p-1.5 hover:bg-[#F8FAFC] rounded-lg transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {dates.map((date, i) => {
            const isSelected = date === selectedDate;
            const hasAppts = appointments.some(a => a.date === date);
            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`py-2 rounded-xl text-center transition-colors ${isSelected
                  ? 'bg-[#06B6D4] text-white'
                  : 'hover:bg-[#F8FAFC] text-[#1E293B]'
                  }`}
              >
                <p>{dateLabels[i].day}</p>

                <p>{dateLabels[i].number}</p>
                {hasAppts && !isSelected && (
                  <span className="inline-block w-1 h-1 rounded-full bg-[#F97316] mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        {/* Appointments List */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#1E293B] font-ui">
              Total Appointments — {displayAppointments.length}
            </h2>
            <div className="flex gap-1">
              {['all', 'confirmed', 'pending'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilterStatus(f)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-colors font-ui ${filterStatus === f
                    ? 'bg-[#06B6D4] text-white'
                    : 'bg-white text-[#64748B] border border-[#E2E8F0]'
                    }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {displayAppointments.map((appt) => {
              const status = getStatusStyle(appt.status);
              console.log("CURRENT STATUS:", appt.status);
              return (
                <div key={appt._id || appt.id} className="bg-white rounded-xl border border-[#E2E8F0] p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <img
                      src={
                        appt.patientAvatar ||
                        `https://ui-avatars.com/api/?name=${appt.patientName || appt.patientEmail
                        }`
                      }
                      alt=""
                      className="w-10 h-10 rounded-full object-cover"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-bold">
                          {user?.role === "doctor"
                            ? (appt.patientName || appt.patientEmail)
                            : (appt.doctorName || appt.doctorEmail)}
                        </p>
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                          style={{ backgroundColor: status.bg, color: status.text }}
                        >
                          {status.label}
                        </span>
                        <p className="text-xs text-[#94A3B8]">
                          {user?.role === "doctor"
                            ? appt.patientEmail
                            : appt.doctorEmail}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#64748B] font-ui">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {appt.time}
                        </span>
                        <span className="flex items-center gap-1">
                          {appt.type === 'video' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                          {appt.type === 'video' ? 'Video Call' : 'In-Person'}
                        </span>
                      </div>
                      <p className="text-xs text-[#94A3B8] mt-1 font-ui">{appt.notes}</p>
                      {appt.meetingLink && appt.status === 'confirmed' && (
                        <a
                          href={appt.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-xs text-[#06B6D4] hover:underline font-ui"
                        >
                          <Video className="w-3 h-3" /> Join Video Call
                        </a>
                      )}
                    </div>
                    <div className="flex gap-3 mt-4">

                      {appt.status?.toLowerCase() === "pending" && (
                        <>
                          <button
                            onClick={() =>
                              handleStatusChange(appt._id || appt.id, "confirmed")
                            }
                            className="bg-green-500 text-white px-4 py-2 rounded"
                          >
                            Accept
                          </button>

                          <button
                            onClick={() =>
                              handleStatusChange(appt._id || appt.id, "cancelled")
                            }
                            className="bg-red-500 text-white px-4 py-2 rounded"
                          >
                            Reject
                          </button>
                        </>
                      )}

                    </div>
                  </div>
                </div>
              );
            })}
            {displayAppointments.length === 0 && (
              <div className="text-center py-10">
                <Calendar className="w-10 h-10 text-[#E2E8F0] mx-auto mb-2" />
                <p className="text-sm text-[#94A3B8] font-ui">No appointments scheduled for this day</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Sidebar */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
          <h3 className="text-sm font-bold text-[#1E293B] mb-4 font-ui">All Upcoming</h3>
          <div className="space-y-3">
            {appointments
              .filter(
                a =>
                  a.status?.toLowerCase() !== 'cancelled' &&
                  a.status?.toLowerCase() !== 'completed'
              )
              .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
              .map(appt => (
                <div key={appt._id || appt.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer">
                  <img
                    src={
                      appt.patientAvatar ||
                      `https://ui-avatars.com/api/?name=${appt.patientName || appt.patientEmail
                      }`
                    }
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#1E293B] truncate font-ui">{appt.patientName}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">{appt.date} at {appt.time}</p>
                  </div>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: getStatusStyle(appt.status).text }}
                  />
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#1E293B] font-ui">Book Appointment</h2>
              <button
                onClick={() => setShowBooking(false)}
                className="p-1.5 hover:bg-[#F8FAFC] rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5 text-[#94A3B8]" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Patient Name</label>
                <input
                  type="text"
                  value={bookingForm.patientName}
                  onChange={e => setBookingForm({ ...bookingForm, patientName: e.target.value })}
                  className="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                  placeholder="Enter patient name"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Email</label>
                <input
                  type="email"
                  value={bookingForm.patientEmail}
                  onChange={e => setBookingForm({ ...bookingForm, patientEmail: e.target.value })}
                  className="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                  placeholder="patient@email.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Date</label>
                  <input
                    type="date"
                    value={bookingForm.date}
                    onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Time</label>
                  <select
                    value={bookingForm.time}
                    onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                  >
                    <option value="">Select time</option>
                    {timeSlots.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Type</label>
                <div className="flex gap-2">
                  {(['video', 'in-person'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setBookingForm({ ...bookingForm, type })}
                      className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors font-ui ${bookingForm.type === type
                        ? 'bg-[#06B6D4] text-white'
                        : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]'
                        }`}
                    >
                      {type === 'video' ? 'Video Call' : 'In-Person'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Notes</label>
                <textarea
                  value={bookingForm.notes}
                  onChange={e => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  className="w-full h-20 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] resize-none font-ui"
                  placeholder="Add notes..."
                />
              </div>
              <button
                onClick={handleBook}
                className="w-full py-3 bg-[#06B6D4] text-white rounded-xl text-sm font-semibold hover:bg-[#0891B2] transition-colors shadow-sm font-ui"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
