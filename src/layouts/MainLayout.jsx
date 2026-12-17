import Sidebar from "@/components/layout/Sidebar"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import { Outlet } from "react-router-dom"
import { useState } from "react"

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return (
   <div className="flex min-h-screen">

    {/* Desktop Sidebar */}
    <div className="hidden lg:block w-64">
      <Sidebar />
    </div>

    {/* Mobile Sidebar */}
    <div className="lg:hidden">
      <Sidebar 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
      />
    </div>

      {/* Content */}
      <div className="flex-1 flex flex-col">
        <Header setSidebarOpen={setSidebarOpen} />
        <div className="flex-1 bg-gray-100 p-4 sm:p-6">
          <Outlet />
        </div>
        <Footer />
      </div>

    </div>
  )
}

export default MainLayout