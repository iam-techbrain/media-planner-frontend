function Footer() {
  const year = new Date().getFullYear(); 
  return (
    <div className="h-10 bg-white border-t flex items-center justify-center text-sm text-gray-500">
      © {year} Media Planner. All rights reserved.
    </div>
  )
}

export default Footer