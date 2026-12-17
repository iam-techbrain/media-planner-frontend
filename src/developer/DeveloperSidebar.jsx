import {
  Building2,
  Users,
  CalendarCheck,
  Image,
  MessageSquare,
  Database,
  ArrowLeft,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Link } from "react-router-dom"

const TABLE_ICONS = {
  organizations: Building2,
  users: Users,
  day_wise_tasks: CalendarCheck,
  day_wise_task_assests: Image,
  day_wise_comments: MessageSquare,
}

export default function DeveloperSidebar({
  tables,
  activeTable,
  onSelectTable,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) {
  const handleSelect = (name) => {
    onSelectTable(name)
    if (onCloseMobile) onCloseMobile()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 md:static bg-slate-900 text-slate-100 flex flex-col shrink-0 min-h-screen transition-all duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${collapsed ? "md:w-20 w-64" : "w-64"}`}
      >
        <div className="px-4 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <Database className="text-indigo-400 shrink-0" size={22} />
            {!collapsed && (
              <div className="truncate">
                <h1 className="font-bold text-base tracking-wide">Dev Console</h1>
                <p className="text-xs text-slate-400">5 Database Tables</p>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>

          {/* Desktop collapse toggle */}
          <button
            onClick={onToggleCollapse}
            className="hidden md:inline-flex p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {tables.map((t) => {
            const Icon = TABLE_ICONS[t.name] || Database
            const isActive = activeTable === t.name
            return (
              <button
                key={t.name}
                onClick={() => handleSelect(t.name)}
                title={collapsed ? `${t.label} (${t.count})` : undefined}
                className={`w-full flex items-center ${
                  collapsed ? "md:justify-center justify-between" : "justify-between"
                } px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span className="truncate">{t.label}</span>}
                </span>
                {!collapsed && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isActive ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <Link
            to="/login"
            title={collapsed ? "Back to Main App" : undefined}
            className={`flex items-center ${
              collapsed ? "md:justify-center" : ""
            } gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-800 hover:text-white transition`}
          >
            <ArrowLeft size={15} className="shrink-0" />
            {!collapsed && <span>Back to Main App</span>}
          </Link>
        </div>
      </aside>
    </>
  )
}
