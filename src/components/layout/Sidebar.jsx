import { Link, useLocation, useParams } from "react-router-dom"
import { LayoutDashboard, CalendarDays, X } from "lucide-react"
import { useEffect } from "react"

function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const { date } = useParams()
  const location = useLocation()
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "auto"
    }

    return () => {
      document.body.style.overflow = "auto"
    }
  }, [sidebarOpen])
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: <LayoutDashboard size={18} />
    },
    {
      name: "Calendar",
      path: "/calendar",
      icon: <CalendarDays size={18} />
    }
  ]

  return (
    <>
      {/* Sidebar */}
      <div
          className={`
            fixed lg:static top-0 left-0 h-full 
            w-64 min-w-[256px] bg-black text-white p-4 z-50
            transform transition-transform duration-300 flex-shrink-0
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            lg:translate-x-0
          `}

      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold">Media Planner</h1>

          <button
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        {/* Menu */}
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path)

            return (
              <li key={item.name}>
                <Link
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 p-2 rounded transition ${
                    isActive ? "bg-gray-800" : "hover:bg-gray-700"
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  )
}

export default Sidebar