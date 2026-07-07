import { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

export default function Messages() {
  const [selectedPatient, setSelectedPatient] = useState("Naruto");

  const [messages, setMessages] = useState([
  { sender: "patient", text: "Hello Doctor" },
  { sender: "doctor", text: "Hello, how are you feeling?" },
  { sender: "patient", text: "I am feeling much better." },
]);

const [newMessage, setNewMessage] = useState("");
useEffect(() => {
  socket.on("receive_message", (data) => {
    setMessages((prev) => [...prev, data]);
  });

  return () => {
    socket.off("receive_message");
  };
}, []);

const sendMessage = () => {
  if (!newMessage.trim()) return;

  const messageData = {
    sender: "doctor",
    text: newMessage,
  };

  socket.emit("send_message", messageData);

  setNewMessage("");
};

  const patients = [
    { name: "Naruto", lastMessage: "Doctor, I feel better now." },
    { name: "Tharun", lastMessage: "Can I book an appointment?" },
  ];


  return (
    <div className="h-[85vh] bg-white rounded-2xl shadow flex overflow-hidden">

      {/* Left Side */}
      <div className="w-1/3 border-r p-4">
        <h2 className="text-2xl font-bold mb-4">
          Messages
        </h2>

        {patients.map((patient) => (
          <div
            key={patient.name}
            onClick={() => setSelectedPatient(patient.name)}
            className="p-3 rounded-xl cursor-pointer hover:bg-gray-100 mb-2"
          >
            <h3 className="font-bold">{patient.name}</h3>
            <p className="text-sm text-gray-500">
              {patient.lastMessage}
            </p>
          </div>
        ))}
      </div>

      {/* Right Side */}
      <div className="flex-1 flex flex-col">

        <div className="p-4 border-b">
          <h2 className="font-bold text-xl">
            {selectedPatient}
          </h2>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`mb-3 flex ${
                msg.sender === "doctor"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-xl ${
                  msg.sender === "doctor"
                    ? "bg-cyan-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t p-4 flex gap-2">
          <input
  type="text"
  placeholder="Type a message..."
  value={newMessage}
  onChange={(e) => setNewMessage(e.target.value)}
  className="flex-1 border rounded-lg p-2"
/>

          <button
  onClick={sendMessage}
  className="bg-cyan-500 text-white px-5 rounded-lg"
>
  Send
</button>
        </div>

      </div>
    </div>
  );
}