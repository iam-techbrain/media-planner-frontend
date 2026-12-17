import { Navigate } from "react-router-dom"

function ProtectedRoute({ children, requiredRole }) {
  const user = localStorage.getItem("user")

  if (!user) {
    return <Navigate to="/login" />
  }

  if (requiredRole && Number(user.role) !== requiredRole) {
    return <Navigate to="/" />;
  }

  return children
}

export default ProtectedRoute