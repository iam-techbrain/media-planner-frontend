import { API_BASE_URL } from "@/config/api"
import { useState, useEffect } from "react";
import { Users } from "lucide-react";

function AdminDashboard() {

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ✅ Default current date
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [totalClients, setTotalClients] = useState(0);
  const [totalAssets, setTotalAssets] = useState(0);
  const [pendingAssets, setPendingAssets] = useState(0);
  const [clientPending, setClientPending] = useState(0);

  // 🔥 Total Clients (no date)
  useEffect(() => {
    fetch(`${API_BASE_URL}/count_of_total_client`)
      .then((res) => res.json())
      .then((data) => {
        if (data.status) {
          setTotalClients(data.total_clients);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  // 🔥 Total Assets
  useEffect(() => {
    fetch(`${API_BASE_URL}/count_of_total_client_upload_assets?date=${selectedDate}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.status) {
          setTotalAssets(data.total_assets);
        }
      })
      .catch((err) => console.error(err));
  }, [selectedDate]);

  // 🔥 Admin Pending
  useEffect(() => {
    fetch(`${API_BASE_URL}/count_of_admin_aproval_pending?date=${selectedDate}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.status) {
          setPendingAssets(data.total_pending_assets);
        }
      })
      .catch((err) => console.error(err));
  }, [selectedDate]);

  // 🔥 Client Pending
  useEffect(() => {
    fetch(`${API_BASE_URL}/count_of_client_aproval_pendding?date=${selectedDate}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.status) {
          setClientPending(data.total_pending_assets);
        }
      })
      .catch((err) => console.error(err));
  }, [selectedDate]);

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning ☀️";
    if (hour < 18) return "Good Afternoon 🌤️";
    return "Good Evening 🌙";
  };

  return (
    <div className="p-6 space-y-4 min-h-screen flex flex-col">

      <div className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-semibold">
          {getGreeting()}, Admin 👋
        </h2>
        <p className="text-sm opacity-90 mt-1">
          Here's what's happening today.
        </p>
      </div>

      {/* 🔥 Header + Date Picker */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border border-gray-300 px-4 py-2 rounded-xl shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {/* 🔥 Showing Date */}
      <p className="text-sm text-gray-500">
        Showing data for: {selectedDate}
      </p>

      {/* 🔥 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* Total Clients */}
        <div className="bg-white shadow-lg rounded-2xl p-5 flex items-center gap-4 border">
          <div className="bg-blue-100 p-3 rounded-full">
            <Users className="text-blue-600" size={28} />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Total Clients</p>
            <h3 className="text-xl font-bold">{totalClients}</h3>
          </div>
        </div>

        {/* Total Assets */}
        <div className="bg-white shadow-lg rounded-2xl p-5 flex items-center gap-4 border">
          <div className="bg-orange-100 p-3 rounded-full">
            <span className="text-orange-600 text-xl">📦</span>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Total Assets</p>
            <h3 className="text-xl font-bold">{totalAssets}</h3>
          </div>
        </div>

        {/* Admin Pending */}
        <div className="bg-white shadow-lg rounded-2xl p-5 flex items-center gap-4 border">
          <div className="bg-red-100 p-3 rounded-full">
            <span className="text-red-600 text-xl">⚠️</span>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Admin Pending</p>
            <h3 className="text-xl font-bold">{pendingAssets}</h3>
          </div>
        </div>

        {/* Client Pending */}
        <div className="bg-white shadow-lg rounded-2xl p-5 flex items-center gap-4 border">
          <div className="bg-yellow-100 p-3 rounded-full">
            <span className="text-yellow-600 text-xl">⏳</span>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Client Pending</p>
            <h3 className="text-xl font-bold">{clientPending}</h3>
          </div>
        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;