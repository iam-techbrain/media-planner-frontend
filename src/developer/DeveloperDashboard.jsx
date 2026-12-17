import { API_BASE_URL } from "@/config/api"
import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { Pencil, Plus, Search, ShieldCheck, Trash2, X } from "lucide-react"

import DeveloperSidebar from "./DeveloperSidebar"
import DeveloperHeader from "./DeveloperHeader"
import DeveloperFooter from "./DeveloperFooter"

const API_BASE = API_BASE_URL

export default function DeveloperDashboard() {
  const navigate = useNavigate()
  const developer = JSON.parse(localStorage.getItem("devUser") || "null")

  const [tables, setTables] = useState([])
  const [activeTable, setActiveTable] = useState("organizations")
  const [columns, setColumns] = useState([])
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingRow, setEditingRow] = useState(null)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const getAuthHeaders = () => {
    const token = localStorage.getItem("devToken")
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    }
  }

  const handleUnauthorized = (status) => {
    if (status === 401 || status === 403) {
      localStorage.removeItem("devToken")
      localStorage.removeItem("devUser")
      navigate("/developer/login")
      return true
    }
    return false
  }

  const fetchTablesSummary = async () => {
    try {
      const res = await fetch(`${API_BASE}/developer/tables`, {
        headers: getAuthHeaders(),
      })
      if (handleUnauthorized(res.status)) return
      const data = await res.json()
      if (data.success) {
        setTables(data.tables)
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to load tables")
    }
  }

  const fetchTableRows = async (tableName = activeTable) => {
    if (!tableName) return
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/developer/tables/${tableName}`, {
        headers: getAuthHeaders(),
      })
      if (handleUnauthorized(res.status)) return
      const data = await res.json()
      if (data.success) {
        setColumns(data.columns || [])
        setRows(data.rows || [])
      } else {
        toast.error(data.detail || "Failed to load rows")
      }
    } catch (err) {
      console.error(err)
      toast.error("Server error while fetching rows")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("devToken")
    if (!token) {
      navigate("/developer/login")
      return
    }
    fetchTablesSummary()
  }, [])

  useEffect(() => {
    const token = localStorage.getItem("devToken")
    if (!token) return
    fetchTableRows(activeTable)
  }, [activeTable])

  const handleLogout = () => {
    localStorage.removeItem("devToken")
    localStorage.removeItem("devUser")
    navigate("/developer/login")
  }

  const handleRefresh = () => {
    fetchTablesSummary()
    fetchTableRows(activeTable)
  }

  const openAddModal = () => {
    const initial = {}
    columns.forEach((col) => {
      if (!col.auto) {
        initial[col.name] = ""
      }
    })
    setEditingRow(null)
    setFormData(initial)
    setModalOpen(true)
  }

  const openEditModal = (row) => {
    const initial = {}
    columns.forEach((col) => {
      if (!col.auto) {
        const val = row[col.name]
        initial[col.name] = val === null || val === undefined ? "" : String(val)
      }
    })
    setEditingRow(row)
    setFormData(initial)
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const url = editingRow
        ? `${API_BASE}/developer/tables/${activeTable}/${editingRow.id}`
        : `${API_BASE}/developer/tables/${activeTable}`
      const method = editingRow ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({ data: formData }),
      })
      if (handleUnauthorized(res.status)) return
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success(data.message || "Saved successfully")
        setModalOpen(false)
        handleRefresh()
      } else {
        toast.error(data.detail || "Save failed")
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to save record")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (rowId) => {
    if (!window.confirm(`Delete record #${rowId} from ${activeTable}?`)) return
    try {
      const res = await fetch(`${API_BASE}/developer/tables/${activeTable}/${rowId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      })
      if (handleUnauthorized(res.status)) return
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success(data.message || "Deleted")
        handleRefresh()
      } else {
        toast.error(data.detail || "Delete failed")
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to delete record")
    }
  }

  const filteredRows = useMemo(() => {
    if (!search.trim()) return rows
    const q = search.toLowerCase()
    return rows.filter((row) =>
      Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q))
    )
  }, [rows, search])

  const activeTableMeta = tables.find((t) => t.name === activeTable)

  return (
    <div className="flex min-h-screen bg-slate-100">
      <DeveloperSidebar
        tables={tables}
        activeTable={activeTable}
        onSelectTable={(name) => {
          setSearch("")
          setActiveTable(name)
        }}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DeveloperHeader
          title={activeTableMeta?.label || activeTable}
          developer={developer}
          onRefresh={handleRefresh}
          onLogout={handleLogout}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onOpenProfile={() => setProfileOpen(true)}
          loading={loading}
        />

        <main className="flex-1 p-3 sm:p-6 overflow-auto">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search in ${activeTable}...`}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                onClick={openAddModal}
                className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
              >
                <Plus size={16} />
                Add Record
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
                    {columns.map((col) => (
                      <th key={col.name} className="px-4 py-3 font-semibold whitespace-nowrap">
                        {col.name}
                      </th>
                    ))}
                    <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-500">
                        Loading records...
                      </td>
                    </tr>
                  ) : filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-500">
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        {columns.map((col) => (
                          <td
                            key={col.name}
                            className="px-4 py-2.5 text-slate-700 max-w-[220px] truncate"
                            title={String(row[col.name] ?? "")}
                          >
                            {row[col.name] === null || row[col.name] === undefined
                              ? "-"
                              : String(row[col.name])}
                          </td>
                        ))}
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(row)}
                              className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(row.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        <DeveloperFooter totalRows={filteredRows.length} activeTable={activeTable} />
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">
                {editingRow ? `Edit #${editingRow.id} (${activeTable})` : `Add to ${activeTable}`}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-3 overflow-y-auto">
              {columns
                .filter((col) => !col.auto)
                .map((col) => (
                  <div key={col.name}>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {col.name}
                      {!col.nullable && <span className="text-red-500 ml-0.5">*</span>}
                      <span className="text-slate-400 ml-1.5">({col.type})</span>
                    </label>
                    <input
                      type={
                        col.type === "integer"
                          ? "number"
                          : col.type === "date"
                          ? "date"
                          : col.name === "password"
                          ? "password"
                          : "text"
                      }
                      value={formData[col.name] ?? ""}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      required={!col.nullable && !(editingRow && col.name === "password")}
                      placeholder={
                        editingRow && col.name === "password"
                          ? "Leave unchanged or enter new password"
                          : ""
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingRow ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {profileOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-600">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="font-semibold text-slate-800">Developer Profile</h3>
              </div>
              <button
                onClick={() => setProfileOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Developer ID</p>
                <p className="font-medium text-slate-800">{developer?.id ?? "-"}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Name</p>
                <p className="font-medium text-slate-800">{developer?.name ?? "-"}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-slate-800">{developer?.email ?? "-"}</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setProfileOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
