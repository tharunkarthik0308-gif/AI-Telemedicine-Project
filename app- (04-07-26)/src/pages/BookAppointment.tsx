import { useState } from "react";

export default function BookAppointment() {
    const [doctorEmail, setDoctorEmail] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");

    const handleBook = async () => {

        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        const response = await fetch(
            "http://localhost:5000/book-appointment",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    patientName: user.name,
                    patientEmail: user.email,

                    doctorName: doctorEmail.split("@")[0],
                    doctorEmail,

                    date,
                    time,
                }),
            }
        );

        const data = await response.json();

        alert(data.message);

        setDoctorEmail("");
        setDate("");
        setTime("");
    };

    return (
        <div className="p-6">

            <h1 className="text-3xl font-bold mb-6">
                Book Appointment
            </h1>

            <input
                type="email"
                placeholder="Doctor Email"
                value={doctorEmail}
                onChange={(e) =>
                    setDoctorEmail(e.target.value)
                }
                className="border p-2 w-full mb-4"
            />

            <input
                type="date"
                value={date}
                onChange={(e) =>
                    setDate(e.target.value)
                }
                className="border p-2 w-full mb-4"
            />

            <input
                type="time"
                value={time}
                onChange={(e) =>
                    setTime(e.target.value)
                }
                className="border p-2 w-full mb-4"
            />

            <button
                onClick={handleBook}
                className="bg-blue-500 text-white px-5 py-2 rounded"
            >
                Book Appointment
            </button>

        </div>
    );
}