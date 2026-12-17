import { API_BASE_URL } from "@/config/api"
import { useState, useEffect } from "react";
import { Plus, Paperclip, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import  "./CalendarPage.css"
import toast from "react-hot-toast"


function CalendarPage(){
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const activeClient = JSON.parse(localStorage.getItem("activeClient") || "null" );
  const navigate = useNavigate();
    if (user.role === 2 && !activeClient) {
      return (
        <div className="p-6">
          <p>Please select a client first</p>
          <button
            onClick={() => navigate("/select-client")}
            className="bg-blue-500 text-white px-4 py-2 rounded mt-3"
          >
            Go to Select Client
          </button>
        </div>
      )
    }

    //Current Date
    const [currentDate, setCurrentDate] = useState(() => {
      const saved = localStorage.getItem("calendarDate");
      return saved ? new Date(saved) : new Date();
    });
    //Current Month
    const monthYear = currentDate.toLocaleString("default", { month: "long", year: "numeric" })
    const changeMonth = (step) => {
        const newDate = new Date(currentDate)
        newDate.setMonth(newDate.getMonth() + step)
        setCurrentDate(newDate)
        localStorage.setItem("calendarDate", newDate.toISOString());
    }
    //Week Days
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    //Calendar Days
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDay = new Date(year, month, 1).getDay()
    const totalDays = new Date(year, month + 1, 0).getDate()

    const calendarDays = []

    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(null)
    }

    for (let i = 1; i <= totalDays; i++) {
      calendarDays.push(i)
    }
    //Calendar Days

    // To Format Date April 2026
    const formatDate = (day) => {
      const m = String(month + 1).padStart(2, "0")
      const d = String(day).padStart(2, "0")
      return `${year}-${m}-${d}`
    }
    // To Format Date April 2026

    //Close Modal
    const [isClosing, setIsClosing] = useState(false)
      const handleClose = () => {
      setIsClosing(true)

      setTimeout(() => {
        setSelectedDay(null)
        setIsClosing(false)
      }, 300) // animation duration
    }
    //Close Modal

    //Details of not visible text
    const [expandedTask, setExpandedTask] = useState(null);
    const [expandedDays, setExpandedDays] = useState({})
    const toggleExpand = (dateKey) => {
      setExpandedDays(prev => ({
        ...prev,
        [dateKey]: !prev[dateKey]
      }))
    }

    
    // Task will add by the modal
    const [selectedDay, setSelectedDay] = useState(null)
    const [taskForm, setTaskForm] = useState({
      title: "",
      description: "",
      posts: "1",
      platform: "instagram"
    });

    const handleSaveTask = async () => {
      if (!taskForm.title || !selectedDay) return;
      const userId = user.role === 2
        ? activeClient?.user_id
        : user.user_id

      const organizationId = user.role === 2
        ? activeClient?.organization_id
      : user.organization_id
      const dateKey = formatDate(selectedDay);

      const payload = {
        organization_id: organizationId,
        user_id: userId,
        post_title: taskForm.title,
        post_description: taskForm.description,
        no_of_posts: taskForm.posts,
        types_of_posts: "social",
        content_caption: "",
        platform: taskForm.platform.toLowerCase(),
        day: selectedDay.toString(),
        date: dateKey
      };
      console.log(payload)
      try {
        const res = await fetch(`${API_BASE_URL}/clientrequest/create`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        await fetchTasks()

        // RESET FORM
        setTaskForm({
          title: "",
          description: "",
          posts: "1",
          platform: "instagram"
        });

        setIsClosing(true);

        setTimeout(() => {
          setSelectedDay(null);
          setIsClosing(false);
        }, 500);

      } catch (err) {
        console.error("Error:", err);
      }
    };
    // Task will add by the modal

    //Update Task In Modal 
     const handleUpdateTask = async () => {
       try {
        const res = await fetch(
          `${API_BASE_URL}/clientrequest/tasks/${expandedTask.id}`, // ✅ FIX
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              post_title: expandedTask.title || "",
              post_description: expandedTask.description || "",
              no_of_posts: String(expandedTask.posts || "1"),
              types_of_posts: "social",
              content_caption: "", 
              platform: expandedTask.platform.toLowerCase()
            })
          }
        );

        const data = await res.json();
        console.log("Updated:", data);

        await fetchTasks();
        setExpandedTask(null);

      } catch (err) {
        console.error(err);
      }
    };
    
    //Fetch Task Which Is Added
    const [tasks, setTasks] = useState({})
      // 🔥 Final decision
      const userId = user.role === 2
        ? activeClient?.user_id
        : user.user_id

      const organizationId = user.role === 2
        ? activeClient?.organization_id
    : user.organization_id

    const fetchTasks = async () => {
      try {
        // ⚠️ Admin safety check
        if (user.role === 2 && (!userId || !organizationId)) {
          console.log("⚠️ Admin but client not selected properly")
          return
        }

        const res = await fetch(`${API_BASE_URL}/clientrequest/tasks/${userId}/${organizationId}`)
        const result = await res.json()

        console.log("API DATA:", result)

        const formatted = {}
        if (!result.status) return
        result.data.forEach(task => {
          const date = task.date

          if (!formatted[date]) {
            formatted[date] = []
          }

          formatted[date].push({
            id: task.id,
            title: task.post_title,
            description: task.post_description,
            posts: task.no_of_posts,
            platform: task.platform,
            day: task.day,
            color: "blue"
          })
        })

        // ✅ 🔥 YEH LINE ADD KARO (CACHE SAVE)
        localStorage.setItem("tasks_cache", JSON.stringify(formatted))
        setTasks(formatted)

      } catch (err) {
        console.error("Error fetching tasks:", err)
      }
    }

    // useEffect(() => {
    //   fetchTasks()
    // }, [userId, organizationId])
    useEffect(() => {
      // ✅ 1. PEHLE CACHE LOAD KARO
      const cached = localStorage.getItem("tasks_cache")

      if (cached) {
        setTasks(JSON.parse(cached)) // ⚡ instant UI
      }

      // ✅ 2. PHIR API CALL (background refresh)
      if (userId && organizationId) {
        fetchTasks()
      }
    }, [])
    //Fetch Task Which Is Added

    // This is drawer open for Excel Download And Upload
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const downloadTemplate = () => {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth(); // UI वाला month

      const totalDays = new Date(year, month + 1, 0).getDate();

      let csvContent =
        "date,post_title,post_description,no_of_posts,types_of_posts,content_caption,platform,day\n";

      for (let day = 1; day <= totalDays; day++) {
        const m = String(month + 1).padStart(2, "0");
        const d = String(day).padStart(2, "0");

        const date = `${year}-${m}-${d}`;

        csvContent += `${date},,,1,,,,${day}\n`;
      }

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;

      // 🔥 filename भी UI month के हिसाब से
      const monthName = currentDate.toLocaleString("default", { month: "short" });

      a.download = `media_planner_${monthName}_${year}.csv`;
      a.click();
    };
    // This is drawer open for Excel Download And Upload

    //Excel Upload 
    const handleExcelUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const userId = user.role === 2
        ? activeClient?.user_id
        : user.user_id;

      const organizationId = user.role === 2
        ? activeClient?.organization_id
        : user.organization_id;

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch(
          `${API_BASE_URL}/clientrequest/upload-excel/${userId}/${organizationId}`,
          {
            method: "POST",
            body: formData
          }
        );

        // ✅ FIRST CHECK RESPONSE
        if (!res.ok) {
          throw new Error("Server error");
        }

        // ✅ SAFE JSON PARSE
        let data;
        try {
          data = await res.json();
        } catch {
          throw new Error("Invalid JSON response");
        }

        console.log("UPLOAD RESPONSE:", data);

        // ✅ DYNAMIC MESSAGE
        toast.success(`${data.message} | Skipped: ${data.skipped_rows}`);

        // ✅ CLOSE DRAWER
        // setIsDrawerOpen(false);
        setTimeout(() => { setIsDrawerOpen(false); }, 1000);

        // ✅ REFRESH UI
        await fetchTasks();


        // ✅ RESET FILE INPUT
        e.target.value = "";

      } catch (err) {
        console.error("UPLOAD ERROR:", err);

        // ❌ ONLY REAL ERROR SHOW
        toast.error("❌ Upload failed");
      }
    };

      return (
        <>
          <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
              <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-5 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

                  {/* LEFT */}
                  <div>
                    <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Media Planner
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                      Plan your content easily
                    </p>
                  </div>

                  {/* RIGHT */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">

                    {/* Client Badge */}
                    {user.role === 2 && activeClient && (
                      <span className="bg-gradient-to-r from-indigo-600 to-blue-500 
                        text-white text-xs sm:text-sm font-semibold 
                        px-3 sm:px-5 py-1.5 sm:py-2 rounded-lg shadow-md">
                        Client: {activeClient.organization_name}
                      </span>
                    )}

                    {/* Upload */}
                    <button
                      onClick={() => setIsDrawerOpen(true)}
                      className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm 
                      bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition"
                    >
                      Upload
                    </button>

                    {/* Month Switcher */}
                    <div className="flex items-center gap-2 bg-gray-50 px-2 sm:px-3 py-1 rounded-lg border">

                      <button
                        onClick={() => changeMonth(-1)}
                        className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center 
                        text-lg sm:text-xl text-gray-500 hover:text-black hover:bg-gray-100 rounded-full transition"
                      >
                        ‹
                      </button>

                      <span className="font-medium text-gray-700 min-w-[90px] sm:min-w-[110px] text-center text-xs sm:text-sm">
                        {monthYear}
                      </span>

                      <button
                        onClick={() => changeMonth(+1)}
                        className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center 
                        text-lg sm:text-xl text-gray-500 hover:text-black hover:bg-gray-100 rounded-full transition"
                      >
                        ›
                      </button>

                    </div>

                  </div>
                </div>
              </div>
              
              {/* WEEK HEADER */}
              <div className="hidden lg:grid grid-cols-7 mb-3 text-sm font-semibold text-gray-900 px-1">
                {weekDays.map((day, index) => (
                  <div key={index} className="text-center">{day}</div>
                ))}
              </div>
             

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
              {calendarDays.map((day, index) => {
                // if (!day) return null
                const dateKey = day ? formatDate(day) : null
                const dayTasks = tasks[dateKey] || []
                const isExpanded = expandedDays[dateKey]
                const visibleTasks = isExpanded ? dayTasks : dayTasks.slice(0, 2)

                return (
                  <div
                  key={index}
                  className={`
                    bg-white rounded-2xl px-1 py-3 min-h-[180px] border border-gray-100
                    ${day 
                      ? "bg-white shadow-md hover:shadow-lg flex flex-col border border-gray-100" 
                      : "hidden lg:block bg-transparent border-none shadow-none"}
                  `}
                    // key={index}
                    // className="bg-white rounded-2xl px-1 py-3 shadow-md hover:shadow-lg transition-all duration-300 min-h-[180px] flex flex-col border border-gray-100"
                  >

                    {day ?  (
                      <>
                        {/* Top */}
                          <div className="flex justify-between items-start">

                          <div className="flex flex-col">
                            <span className="text-blue-600 font-semibold text-sm">
                              {day}
                            </span>

                            <span className="text-xs text-gray-400">
                              {new Date(
                                currentDate.getFullYear(),
                                currentDate.getMonth(),
                                day
                              ).toLocaleDateString("en-US", {
                                weekday: "short"
                              })}
                            </span>
                          </div>

                        </div>

                          {dayTasks.length === 0 && (
                            <div className="text-[10px] text-gray-400 text-center mt-2">
                              No tasks Added
                            </div>
                          )}

                        {/* Middle */}
                        <div className="flex-1 flex flex-col gap-2 overflow-hidden min-w-0">
                          {visibleTasks.map((task, i) => (
                            <div
                              key={task.id || i}
                              title={task.title}
                              onClick={() => setExpandedTask(task)}
                              className="cursor-pointer text-xs font-semibold px-3 py-1 rounded-lg bg-gradient-to-r from-indigo-100 to-blue-100 text-indigo-700 leading-5 break-words shadow-sm hover:shadow-md transition"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {task.title}
                            </div>
                          ))}

                          {dayTasks.length > 2 && (
                            <button
                              onClick={() => toggleExpand(dateKey)}
                              className="text-xs text-blue-600 font-semibold hover:underline text-left cursor-pointer"
                            >
                              {isExpanded ? "Show less" : `+${dayTasks.length - 2} more`}
                            </button>
                          )}
                        </div>

                        {/* Bottom */}
                        <div className="mt-3 flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/assets/${dateKey}`)}
                            className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center justify-center shadow-sm"
                          >
                            <Paperclip size={16} />
                          </button>

                          <button
                            onClick={() => setSelectedDay(day)}
                            className="w-7 h-7 rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:opacity-90 flex items-center justify-center shadow-md"
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                      </>
                    ) : (
                     <div className="h-full hidden lg:block" />
                    )}
                  </div>
                )
              })}
            </div>

            {selectedDay && (
              <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">

                <div className={`w-[420px] bg-white rounded-2xl shadow-xl p-6 
                  ${isClosing ? "animate-scaleOut" : "animate-scaleIn"}`}>

                  {/* HEADER */}
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">Add Task</h2>
                      <p className="text-xs text-gray-500">Day {selectedDay}</p>
                    </div>

                    <button onClick={handleClose} className="text-gray-400 hover:text-black text-lg">
                      ✕
                    </button>
                  </div>

                  {/* FORM */}
                  <div className="flex flex-col gap-4">

                    {/* TITLE */}
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Post Title</label>
                      <input
                        type="text"
                        value={taskForm.title}
                        onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                        placeholder="e.g. Instagram post for campaign"
                        className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none px-3 py-2 rounded-lg text-sm"
                      />
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Description</label>
                      <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                        placeholder="Optional details..."
                        className="w-full border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none px-3 py-2 rounded-lg text-sm resize-none"
                        rows={3}
                      />
                    </div>

                    {/* ROW */}
                    <div className="grid grid-cols-2 gap-3">

                      {/* POSTS */}
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">No. of Posts</label>
                        <input
                          type="number" value={taskForm.posts} onChange={(e) => setTaskForm({ ...taskForm, posts: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>

                      {/* PLATFORM */}
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Platform</label>
                        <select value={taskForm.platform} onChange={(e) => setTaskForm({ ...taskForm, platform: e.target.value })}className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                          <option value="instagram">Instagram</option>
                          <option value="facebook">Facebook</option>
                          <option value="linkedin">LinkedIn</option>
                        </select>
                      </div>

                    </div>

                  </div>

                  {/* ACTIONS */}
                  <div className="flex justify-end gap-3 mt-6">

                    <button
                      onClick={handleClose}
                      className="px-4 py-2 text-sm rounded-lg border hover:bg-gray-100 transition"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleSaveTask}
                      className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md transition active:scale-95"
                    >
                      Save Task
                    </button>

                  </div>

                </div>
              </div>
            )}

          </div>

            {expandedTask && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

                <div className="bg-white p-6 rounded-xl w-[420px] shadow-xl">

                  {/* HEADER */}
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-gray-800">Edit Task</h2>

                    <button
                      onClick={() => setExpandedTask(null)}
                      className="text-gray-400 hover:text-black text-lg"
                    >
                     <X size={20} />
                    </button>
                  </div>

                  {/* FORM */}
                  <div className="flex flex-col gap-4">

                    {/* TITLE */}
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Post Title</label>
                      <input type="text"  value={expandedTask?.title || ""} onChange={(e) => setExpandedTask({...expandedTask, title: e.target.value})} className="w-full border px-3 py-2 rounded-lg text-sm"/>
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Description</label>
                      <textarea value={expandedTask?.description || ""} onChange={(e) => setExpandedTask({...expandedTask, description: e.target.value})} className="w-full border px-3 py-2 rounded-lg text-sm" rows={3}/>
                    </div>

                    {/* ROW */}
                    <div className="grid grid-cols-2 gap-3">

                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Posts</label>
                        <input value={expandedTask?.posts || ""} onChange={(e) => setExpandedTask({...expandedTask, posts: e.target.value})} type="number" className="w-full border px-3 py-2 rounded-lg text-sm"/>
                      </div>

                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Platform</label>
                        <select className="w-full border px-3 py-2 rounded-lg text-sm" value={expandedTask?.platform || ""} onChange={(e) => setExpandedTask({...expandedTask, platform: e.target.value})}>
                          <option value="instagram">Instagram</option>
                          <option value="facebook">Facebook</option>
                          <option value="linkedin">LinkedIn</option>
                        </select>
                      </div>

                    </div>

                  </div>

                  {/* ACTIONS */}
                  <div className="flex justify-end gap-3 mt-6">

                    <button
                      onClick={() => setExpandedTask(null)}
                      className="px-4 py-2 text-sm border rounded-lg"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleUpdateTask}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg"
                    >
                      Update Task
                    </button>

                  </div>

                </div>

              </div>
            )}

           {isDrawerOpen && (
              <div className="fixed inset-0 z-50 flex">

                {/* BACKDROP */}
                <div
                  className="flex-1 bg-black/40 backdrop-blur-sm transition-opacity"
                  onClick={() => setIsDrawerOpen(false)}
                />

                {/* DRAWER */}
                <div className="w-[420px] bg-white h-full shadow-2xl p-6 animate-slideIn flex flex-col rounded-l-2xl">

                  {/* HEADER */}
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">📂 Upload Tasks</h2>
                      <p className="text-sm text-gray-500">Import tasks using template</p>
                    </div>
                    <button
                      onClick={() => setIsDrawerOpen(false)}
                      className="text-gray-400 hover:text-gray-700 text-xl transition"
                    >
                      ✕
                    </button>
                  </div>

                  {/* DIVIDER */}
                  <hr className="mb-6 border-gray-200" />

                  {/* DOWNLOAD BUTTON */}
                  <button
                    onClick={downloadTemplate}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium border rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                  >
                    ⬇ Download Template
                  </button>

                  {/* GAP */}
                  <div className="h-3"></div>

                  {/* UPLOAD BUTTON */}
                  <label className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg cursor-pointer hover:opacity-90 transition">
                    ⬆ Upload File
                    <input
                      type="file"
                      accept=".csv,.xlsx"
                      onChange={handleExcelUpload}
                      className="hidden"
                    />
                  </label>

                  {/* HELP TEXT */}
                  <div className="mt-6 bg-gray-50 rounded-lg p-4 text-xs text-gray-600 leading-relaxed">
                    <p className="font-semibold mb-2">How it works:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Download template</li>
                      <li>Fill your tasks</li>
                      <li>Upload file</li>
                    </ol>
                  </div>

                  {/* FOOT SPACE */}
                  <div className="flex-1"></div>
                </div>
              </div>
            )}

        </>

      )
  }

export default CalendarPage