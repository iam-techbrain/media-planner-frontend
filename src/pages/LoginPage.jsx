import { API_BASE_URL } from "@/config/api"
import { useState } from "react"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"

function LoginPage() {
  const [form, setForm] = useState({
    email: "",
    password: ""
  })

  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) {
        alert("All fields are required")
        return
    }
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
    })

    const data = await response.json()

    if (response.ok && data.success) {
        // console.log("Success:", data)
        toast.success(data.message)
        // store login state
        localStorage.setItem("user", JSON.stringify(data))
        localStorage.setItem("token", data.access_token)
        // redirect after 1 second (optional)
        setTimeout(() => {
            navigate("/")
        }, 1000)
    } else {
        console.log("Error:", data)
        toast.error(data.detail || data.message)
    }

    } catch (error) {
        console.error("Network Error:", error)
        alert("Server not reachable")
    }
  }

  return (
    <>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow w-96">
          <h2 className="text-xl font-bold mb-4">Login</h2>

          <input type="email" name="email" placeholder="Email" onChange={handleChange} className="w-full mb-3 p-2 border rounded"/>

          <input type="password" name="password" placeholder="Password" onChange={handleChange} className="w-full mb-4 p-2 border rounded"/>

          <button className="w-full bg-black text-white p-2 rounded">
              Login
          </button>

          {/* 🔥 ADD THIS */}
          <p className="text-sm text-center mt-4">
            New User?{" "}
            <span 
              className="text-blue-600 cursor-pointer"
              onClick={() => navigate("/register")}
            >
              Register
            </span>
          </p>
        </form>
        <p className="text-[10px] text-gray-400/75 text-center mt-6">
          <span
            onClick={() => navigate("/developer/login")}
            className="cursor-pointer hover:text-gray-500"
          >
            dev: dev@mediaplanner.com / dev12345
          </span>
        </p>
        {/* <pre>{JSON.stringify(form, null, 2)}</pre> */}
    </>

  )
}

export default LoginPage