import { useState } from "react";

export default function Settings() {

  const user =
    JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState(user.name || "");
  const [email] = useState(user.email || "");
  const [hospital, setHospital] = useState(
    user.hospital || ""
  );

  const saveProfile = () => {

    const updatedUser = {
      ...user,
      name,
      hospital,
    };

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    alert("Profile Updated Successfully ✅");
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow">

      <h1 className="text-3xl font-bold mb-6">
        Settings
      </h1>

      <div className="space-y-4">

        <div>
          <label className="font-semibold">
            Name
          </label>

          <input
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            className="w-full border p-3 rounded-lg mt-2"
          />
        </div>

        <div>
          <label className="font-semibold">
            Email
          </label>

          <input
            value={email}
            disabled
            className="w-full border p-3 rounded-lg mt-2 bg-gray-100"
          />
        </div>

        <div>
          <label className="font-semibold">
            Hospital
          </label>

          <input
            value={hospital}
            onChange={(e) =>
              setHospital(e.target.value)
            }
            className="w-full border p-3 rounded-lg mt-2"
          />
        </div>

        <button
          onClick={saveProfile}
          className="bg-cyan-500 text-white px-6 py-3 rounded-lg"
        >
          Save Changes
        </button>

      </div>

    </div>
  );
}