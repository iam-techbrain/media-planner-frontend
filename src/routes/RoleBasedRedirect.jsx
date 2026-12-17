import AdminDashboard from "@/pages/AdminDashboard";
import ClientDashboard from "@/pages/ClientDashboard";

function RoleBasedRedirect() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (user.role === 2) return <AdminDashboard />;
  if (user.role === 1) return <ClientDashboard />;

  return <div>No Access</div>;
}

export default RoleBasedRedirect;