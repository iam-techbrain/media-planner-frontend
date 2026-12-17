import { useNavigate } from "react-router-dom"
import { useState, useEffect, useRef } from "react"
import toast from "react-hot-toast"
import { User, LogOut, RefreshCcw, Menu } from "lucide-react"

function Header({ setSidebarOpen }) {
  const user = JSON.parse(localStorage.getItem("user"))
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("activeClient")
    toast.success("Logged out successfully")
    navigate("/login")
  }

  //  localStorage.removeItem("activeClient");
  //     navigate("/select-client");
  //     // 🔥 toast after navigation (better UX)
  //     setTimeout(() => {
  //       toast.success("Move to select client page");
  //     }, 100);

  const handleChangeClient = () => {
      localStorage.removeItem("activeClient");
      navigate("/select-client");
      // 🔥 toast after navigation (better UX)
      setTimeout(() => {
        toast.success("Move to select client page");
      }, 100);
  }

  // 🔥 Close dropdown on outside click
  const ref = useRef()
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="h-16 sm:h-16 bg-white shadow flex items-center justify-between px-6 sm:px-6 gap-3">
      {/* Hamburger */}
      <div className="flex items-center gap-2">

        <button
          className="lg:hidden p-2"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={22} />
        </button>

        <h1 className="text-base sm:text-lg font-semibold truncate">
          Media Planner
        </h1>

      </div>

      {/* 🔥 USER ICON DROPDOWN */}
      <div ref={ref} className="relative shrink-0">

        <button
          onClick={(e) => {
            e.stopPropagation()
            setOpen(!open)
          }}
          className="bg-gray-100 p-2 sm:p-2.5 rounded-full hover:bg-gray-200 transition shrink-0"
        >
          <User size={20} />
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-44 sm:w-56 bg-white rounded-xl shadow-xl ring-1 ring-gray-200 z-50 overflow-hidden">
            {/* Change Client */}
            {user?.role === 2 && (
              <button
                onClick={handleChangeClient}
                className="w-full flex items-center gap-2 px-3 sm:px-4 py-2.5 text-sm sm:text-base text-gray-700 hover:bg-gray-50 transition font-medium"
              >
                <RefreshCcw size={20}/> <span>Change Client</span>
              </button>
            )}

            {/* Divider */}
            {user?.role === 2 && <hr className="border-gray-100" />}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 sm:px-4 py-2.5 text-sm sm:text-base text-red-600 hover:bg-red-50 transition font-medium"
            >
              <LogOut size={20} /> <span>Logout</span>
            </button>
          </div>
        )}
      </div>

    </div>
  )
}

export default Header
