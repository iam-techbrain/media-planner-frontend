import { API_BASE_URL } from "@/config/api"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Building2, Search } from "lucide-react"

function SelectClient() {
  const navigate = useNavigate()

  const [clients, setClients] = useState([])
  const [search, setSearch] = useState("")

  // 🔥 FETCH CLIENTS FROM API
  useEffect(() => {
    fetch(`${API_BASE_URL}/clientrequest/allclients`)
      .then(res => res.json())
      .then(data => {
        console.log("API DATA:", data)
        setClients(data)
      })
      .catch(err => console.error("API ERROR:", err))
  }, [])

  // 🔍 FILTER
  const filteredClients = clients.filter(client =>
    (client.organization_name || "").toLowerCase().includes(search.toLowerCase())
  )

  const handleSelect = (client) => {
    localStorage.setItem("activeClient", JSON.stringify(client))
    navigate("/calendar")
  }

  return (
    <div className="p-6">

      {/* HEADER */}
      <h1 className="text-2xl font-bold mb-2">Select Client</h1>
      <p className="text-gray-500 mb-6">
        Choose a client to manage their data
      </p>

      {/* 🔍 SEARCH */}
      <div className="flex items-center border rounded-lg px-3 py-2 mb-6 bg-white shadow-sm">
        <Search size={18} className="text-gray-400 mr-2" />
        <input
          type="text"
          placeholder="Search client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none text-sm"
        />
      </div>

      {/* 🧱 CLIENT CARDS */}
      {filteredClients.length === 0 ? (
        <div className="text-center text-gray-500">
          No clients found
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">

          {filteredClients.map(client => (
            <div
              key={client.organization_id}
              onClick={() => handleSelect(client)}
              className="bg-white border rounded-xl p-5 shadow hover:shadow-lg transition cursor-pointer flex items-center gap-4"
            >
              {/* ICON */}
              <div className="bg-blue-100 p-3 rounded-full">
                <Building2 className="text-blue-600" size={22} />
              </div>

              {/* INFO */}
                <div>
                    <h2 className="font-semibold text-gray-800">
                        {client.organization_name}
                    </h2>

                    <p className="text-xs text-gray-500">
                        Organization ID: {client.organization_id}
                    </p>
                </div>
            </div>
          ))}

        </div>
      )}
    </div>
  )
}

export default SelectClient