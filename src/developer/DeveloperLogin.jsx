import { API_BASE_URL } from "@/config/api"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { ArrowLeft, Database, Eye, EyeOff, Lock, Mail } from "lucide-react"

const API_BASE = API_BASE_URL

export default function DeveloperLogin() {
  const [form, setForm] = useState({ email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Soft background glow */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 w-full max-w-md p-7 sm:p-8">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-600 text-white rounded-xl shadow-md shadow-indigo-500/25">
            <Database size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              Developer Console
            </h1>
            <p className="text-xs text-slate-500">
              Sign in to manage MediaPlanner database
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Developer Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="dev@mediaplanner.com"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-medium py-2.5 rounded-xl shadow-md shadow-indigo-500/20 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login to Developer Console"}
          </button>
        </form>

        {/* Subtle low-contrast default credentials hint */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400/80">
          <span
            onClick={() =>
              setForm({ email: "dev@mediaplanner.com", password: "dev12345" })
            }
            title="Click to autofill"
            className="cursor-pointer hover:text-slate-500 transition"
          >
            dev@mediaplanner.com · dev12345
          </span>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-600 transition"
          >
            <ArrowLeft size={12} />
            App Login
          </Link>
        </div>
      </div>
    </div>
  )
}
