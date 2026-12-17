import { API_BASE_URL } from "@/config/api"
import { useState } from "react"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import  "./CalendarPage.css"


function Register() {
const navigate = useNavigate()
  const [form, setForm] = useState({
    name: "",
    organization_name: "",
    email: "",
    password: "",
    role: 1,
  })

  
  const handleChange = (e) => {
    //   console.log(e)
      setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.organization_name || !form.email || !form.password) {
        alert("All fields are required")
        return
    }
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
        })

        const data = await response.json()

        if (response.ok && data.success) {
            console.log("Success:", data)
            toast.success(data.message)
            // store login state
            localStorage.setItem("user", JSON.stringify(data))
            // redirect after 1 second (optional)
            setTimeout(() => {
                navigate("/login")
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
    <div className="flex items-center justify-center min-h-screen bg-gray-100">

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-2xl w-96">
        <h2 className="text-xl font-bold mb-4">Register</h2>

        <input type="text" name="name" placeholder="Name" value={form.name} onChange={handleChange} className="w-full mb-3 p-2 border rounded" autoComplete="off"/>

        <input type="text" name="organization_name" placeholder="Organization Name" value={form.organization_name} onChange={handleChange} className="w-full mb-3 p-2 border rounded" autoComplete="off"/>

        <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} className="w-full mb-3 p-2 border rounded" autoComplete="off"/>

        <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} className="w-full mb-4 p-2 border rounded" autoComplete="new-password"/>

        <button className="w-full bg-black text-white p-2 rounded">Register</button>

          {/* 🔥 ADD THIS */}
          <p className="text-sm text-center mt-4">
            Already have an account?{" "}
            <span 
              className="text-blue-600 cursor-pointer"
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </p>
      </form>
    {/* <pre>{JSON.stringify(form, null, 2)}</pre> */}
    </div>
  )
}

export default Register