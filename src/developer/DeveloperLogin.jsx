import { API_BASE_URL } from "@/config/api"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { Database, Lock, Mail } from "lucide-react"

const API_BASE = API_BASE_URL

export default function DeveloperLogin() {
  const [form, setForm] = useState({ email: "", password: "" })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) {
      toast.error("Email and password are required")
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/developer/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        localStorage.setItem("devToken", data.access_token)
        localStorage.setItem("devUser", JSON.stringify(data.developer))
        toast.success(data.message || "Login successful")
        navigate("/developer")
      } else {
        toast.error(data.detail || data.message || "Invalid credentials")
      }
    } catch (err) {
      console.error(err)
      toast.error("Backend server not reachable")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-xl">
            <Database size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Developer Login</h1>
            <p className="text-xs text-slate-500">Sign in to manage database tables</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Developer Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="dev@mediaplanner.com"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login to Developer Console"}
          </button>
        </form>
      </div>
    </div>
  )
}
