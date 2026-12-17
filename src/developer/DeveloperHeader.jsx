import { useEffect, useRef, useState } from "react"
import { ChevronDown, LogOut, Menu, RefreshCw, User } from "lucide-react"

export default function DeveloperHeader({
  title,
  developer,
  onRefresh,
  onLogout,
  onOpenMobileSidebar,
  onOpenProfile,
  loading,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const initial = (developer?.name || developer?.email || "D").charAt(0).toUpperCase()

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold text-slate-800 truncate">
            {title || "Developer Panel"}
          </h2>
          <p className="hidden sm:block text-xs text-slate-500">
            Manage records directly in the database
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-700 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          <span className="hidden sm:inline">Refresh</span>
        </button>

        {/* Right-side Profile & Logout Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initial}
            </span>
            <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[140px] truncate">
              {developer?.name || "Developer"}
            </span>
            <ChevronDown
              size={15}
              className={`text-slate-500 transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-40">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {developer?.name || "Developer"}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {developer?.email || ""}
                </p>
              </div>

              <button
                onClick={() => {
                  setDropdownOpen(false)
                  onOpenProfile()
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <User size={15} className="text-slate-500" />
                Profile
              </button>

              <button
                onClick={() => {
                  setDropdownOpen(false)
                  onLogout()
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
