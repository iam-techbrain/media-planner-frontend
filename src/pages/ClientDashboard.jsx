import { useState, useEffect } from "react";
import { Building2 } from "lucide-react";

function ClientDashboard() {

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning ☀️";
    if (hour < 18) return "Good Afternoon 🌤️";
    return "Good Evening 🌙";
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const updated = JSON.parse(localStorage.getItem("user") || "null");
      setUser(updated);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  if (!user) {
    return <p className="p-6">Please login first</p>;
  }

  return (
    <div className="p-6 space-y-6">

      {/* 🔥 Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-semibold">
          {getGreeting()}, {user.name} 👋
        </h2>
        <p className="text-sm opacity-90 mt-1">
          Welcome to your dashboard.
        </p>
      </div>

      {/* 🔥 Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Organization Card */}
        <div className="bg-white shadow-lg rounded-2xl p-5 flex items-start gap-4 border">
          <div className="bg-green-100 p-3 rounded-full">
            <Building2 className="text-green-600" size={28} />
          </div>

          <div>
            <p className="text-gray-500 text-sm">Organization Details</p>

            <h3 className="text-lg font-semibold">
              {user.organization_name}
            </h3>

            <p className="text-sm text-gray-600 mt-1">
              User: {user.name}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}

export default ClientDashboard;