import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function HealthMetrics() {

  const reports =
    JSON.parse(
      localStorage.getItem("allScans") || "[]"
    );

  return (
    <div className="p-6">

      <h1 className="text-3xl font-bold mb-6">
        Health Metrics
      </h1>

      <div className="bg-white p-6 rounded-xl shadow">

        <h2 className="text-xl font-bold mb-4">
          Heart Rate Trend
        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >
          <LineChart data={reports}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="date" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="heartRate"
              stroke="#3B82F6"
            />

          </LineChart>
        </ResponsiveContainer>

      </div>

      <div className="bg-white p-6 rounded-xl shadow mt-6">

        <h2 className="text-xl font-bold mb-4">
          Stress Level Trend
        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >
          <LineChart data={reports}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="date" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="stressValue"
              stroke="#EF4444"
            />

          </LineChart>
        </ResponsiveContainer>

      </div>

    </div>
  );
}