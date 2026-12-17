import { useState, useEffect, useRef  } from "react";
import { useParams } from "react-router-dom";
import { Trash2 , FileText, FileSpreadsheet, File, Download, Images, Check, X, RefreshCw } from "lucide-react"; 
import JSZip from "jszip";
import { saveAs } from "file-saver";
import toast from "react-hot-toast"

export default function AssetsUpload() {
const chatBoxRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const activeClient = JSON.parse(localStorage.getItem("activeClient") || "null");
  const role = user.role;
  const { date } = useParams();

  const currentDate = new Date(date);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const formattedDate = date; // ✅ BEST

  const days = Array.from({ length: totalDays }, (_, i) => `Day ${i + 1}`);
  const selectedDay = currentDate.getDate();
  const [activeDay, setActiveDay] = useState(selectedDay);

  //Image Preview 
  const [previewImage, setPreviewImage] = useState(null);

  const [selectedImages, setSelectedImages] = useState([]);

    // Handle multiple uploads
    const handleImageChange = (e) => {
      const files = Array.from(e.target.files);

      const newPhotos = files.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
        file: file, // 🔥 must
      }));

      setSelectedImages((prev) => [...prev, ...newPhotos]);
      e.target.value = null;
    };

    // Handle file change
    const handleFileChange = (e) => {
      const selected = Array.from(e.target.files);

      const newFiles = selected.map((file) => ({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
        file: file,
      }));

      setSelectedDocs((prev) => [...prev, ...newFiles]);
      e.target.value = null;
    };

    // Base 64 Convert Function Need to check
    const convertToBase64 = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = () => resolve(reader.result); // base64 mil jayega
        reader.onerror = (error) => reject(error);
      });
    };

    const handleSubmit = async () => {
      if (selectedImages.length === 0 && selectedDocs.length === 0) {
        toast.error("Please add at least one asset before submitting");
        return; // 🚫 stop function
      }
      try {
        // 📸 Images upload
        for (let img of selectedImages) {
          const formData = new FormData();

          formData.append("organization_id", organizationId);
          formData.append("user_id", userId);
          formData.append("day", activeDay);
          formData.append("date", formattedDate);
          formData.append("file_type", "image");
          formData.append("file", img.file);

          const res = await fetch("http://127.0.0.1:8000/taskassests/upload", {
            method: "POST",
            body: formData,
          });
          const result = await res.json().catch(() => ({}));
          if (!res.ok || result.error) {
            throw new Error(result.detail || result.error || "Image upload failed");
          }
        }

        // 📂 Documents upload
        for (let f of selectedDocs) {
          const formData = new FormData();

          formData.append("organization_id", organizationId);
          formData.append("user_id", userId);
          formData.append("day", activeDay);
          formData.append("date", formattedDate);

          const name = f.file.name.toLowerCase();

          let type = "file";

          if (name.endsWith(".pdf")) type = "pdf";
          else if (name.endsWith(".doc") || name.endsWith(".docx")) type = "doc";
          else if (name.endsWith(".xls") || name.endsWith(".xlsx")) type = "excel";
          else if (name.endsWith(".txt")) type = "txt";

          formData.append("file_type", type); // 🔥 important
          formData.append("file", f.file);    // 🔥 direct file

          const res = await fetch("http://127.0.0.1:8000/taskassests/upload", {
            method: "POST",
            body: formData,
          });
          const result = await res.json().catch(() => ({}));
          if (!res.ok || result.error) {
            throw new Error(result.detail || result.error || "Document upload failed");
          }
        }
        await loadAssets();
        await fetchStatus();
        setSelectedImages([]);
        setSelectedDocs([]);

        toast.success("Assets uploaded successfully")

      } catch (err) {
        console.error(err);
        toast.error(err.message || "Failed to upload assets");
      }
    };
    const [isDeleting, setIsDeleting] = useState(false);

    
   const BASE_URL = "http://127.0.0.1:8000";

    // 🔹 STATES
    const [photos, setPhotos] = useState([]);
    const [files, setFiles] = useState([]);
    const [selectedDocs, setSelectedDocs] = useState([]);

    // 🔹 FILTER (day-wise)
    const filteredPhotos = photos.filter(
      item => Number(item.day) === Number(activeDay)
    );

    const filteredFiles = files.filter(
      item => Number(item.day) === Number(activeDay)
    );

    // 🔹 USER INFO
    const userId = user.role === 2
      ? activeClient?.user_id
      : user.user_id;

    const organizationId = user.role === 2
      ? activeClient?.organization_id
      : user.organization_id;

    // 🔹 FETCH API
    const fetchAssets = async () => {
      try {
        if (user.role === 2 && (!userId || !organizationId)) {
          console.log("⚠️ Admin but no client selected");
          return [];
        }

        const res = await fetch(
          `http://127.0.0.1:8000/taskassests/tasks/${userId}/${organizationId}`
        );

        const result = await res.json();
        console.log("Assets Fetch:", result);
        return result.data || [];

      } catch (err) {
        console.error(err);
        return [];
      }
    };

    // 🔹 LOAD FUNCTION (OPTIMIZED)
    const loadAssets = async () => {
      console.log("This is loadassets function");
      const data = await fetchAssets();

      if (!data) return;

      // 📸 Images (FIXED URL)
      const images = data
        .filter(item => item.file_type === "image")
        .map(item => ({
          ...item,
          file: BASE_URL + item.file   // 🔥 FIX
        }));

      setPhotos(images);

      console.log('Image files:', images);

      // 📂 Documents (FIXED URL)
      const docs = data
        .filter(item => item.file_type !== "image")
        .map(item => ({
          id: item.id,
          name: `${item.file_type.toUpperCase()}_${item.id}`,
          type: item.file_type,
          url: BASE_URL + item.file,   // 🔥 FIX
          day: item.day,
        }));

      setFiles(docs);
    };

    // Load assets & status once when user, org, or activeDay changes (no auto-refresh)
    useEffect(() => {
      loadAssets();
      fetchStatus();
    }, [userId, organizationId, activeDay]);

    // Delete Image Assets 
    const handleDeleteFromDB = async (id) => {
      if (!window.confirm("Delete this image permanently?")) return;
      try {
        setIsDeleting(true); // 🔥 STOP polling temporarily
        const res = await fetch(
          `http://127.0.0.1:8000/taskassests/delete/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        const result = await res.json();

        if (result.success) {
          toast.success("Image deleted");
          setPhotos(prev => prev.filter(item => item.id !== id));
          setFiles(prev => prev.filter(item => item.id !== id));
          await fetchStatus();
        } else {
          toast.error("Delete failed");
        }
      } catch (err) {
        console.error(err);
        toast.error("Server error");
      } finally {
        // 🔥 2 sec baad polling wapas start
        setTimeout(() => {
          setIsDeleting(false);
        }, 2000);
      }
    };

    // Handle Delete Files
    const handleDeleteFile = async (id) => {
      if (!window.confirm("Delete this file?")) return;

      try {
        const res = await fetch(
          `http://127.0.0.1:8000/taskassests/delete/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        const result = await res.json();

        if (result.success) {
          toast.success("File deleted");

          // ✅ UI update
        await loadAssets();

        } else {
          toast.error("Delete failed");
        }

      } catch (err) {
        console.error(err);
        toast.error("Server error");
      }
    };


      const approveImage = async (id) => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/taskassests/update/image-approval/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            approval_status: 1
          })
        });

        const data = await res.json();
        console.log("Image Response:", data);

        // 🔥 UI update instantly (NO RELOAD)
        setPhotos(prev =>
          prev.map(item =>
            item.id === id
              ? { ...item, approval_status: 1 }
              : item
          )
        );

        toast.success("Image Approved");

      } catch (err) {
        console.error(err);
      }
    };

    const rejectImage = async (id) => {
      try {
        await fetch(`http://127.0.0.1:8000/taskassests/update/image-approval/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            approval_status: 2
          })
        });

        // 🔥 ADD THIS
        setPhotos(prev =>
          prev.map(item =>
            item.id === id
              ? { ...item, approval_status: 2 }
              : item
          )
        );
        toast.success("Image Rejected");

      } catch (err) {
        console.error(err);
      }
    };

    //Request for approval status change by admin
    const handleAdminStatusChange = async () => {
      try {
        const userId = user.role === 2
          ? activeClient?.user_id
          : user.user_id;

        const organizationId = user.role === 2
          ? activeClient?.organization_id
          : user.organization_id;

        const res = await fetch(
          `http://127.0.0.1:8000/taskassests/update/requestapproval/${userId}/${organizationId}/${activeDay}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              status: 2   // 🔥 0 = request / 1 = approved (as per your logic)
            })
          }
        );

        toast.success("Request sent for approval");
        // 🔥 ADD THIS LINE
        fetchStatus();

      } catch (err) {
        console.error(err);
      }
    };

    //Request for approval status change by client
    const handleClientStatusChange = async () => {
      try {

        const userId = user.role === 2
          ? activeClient?.user_id
          : user.user_id;

        const organizationId = user.role === 2
          ? activeClient?.organization_id
          : user.organization_id;

        const res = await fetch(
          `http://127.0.0.1:8000/taskassests/update/requestapproval/${userId}/${organizationId}/${activeDay}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              status: 3   // 🔥 0 = request / 1 = approved (as per your logic)
            })
          }
        );

        toast.success("Successfully approved");

        // 🔥 ADD THIS LINE
        fetchStatus();

      } catch (err) {
        console.error(err);
      }
    };

    // Get Task Assets Status
    const [statusMap, setStatusMap] = useState({});
    // const currentStatus = statusMap[activeDay];

    const fetchStatus = async () => {
      try {
        const userId = user.role === 2
          ? activeClient?.user_id
          : user.user_id;

        const organizationId = user.role === 2
          ? activeClient?.organization_id
          : user.organization_id;

        const res = await fetch(
          `http://127.0.0.1:8000/taskassests/daywisestatus/${userId}/${organizationId}/${activeDay}/?date=${formattedDate}`
        );

        const data = await res.json();

        setStatusMap(prev => {
          const updated = { ...prev };

          if (data.length > 0) {
            data.forEach(item => {
              updated[item.day] = item.status;
            });
          } else {
            updated[activeDay] = null; // 🔥 important
          }

          return updated;
        });

      } catch (err) {
        console.error(err);
      }
    };

    useEffect(() => {
      fetchStatus();
    }, [activeDay]);



    const [message, setMessage] = useState("");
    const handleSend = async () => {

      if (!message.trim()) return; // 🔥 fix
        const userId = user.role === 2
          ? activeClient?.user_id
          : user.user_id;

        const organizationId = user.role === 2
          ? activeClient?.organization_id
          : user.organization_id;

        await fetch("http://127.0.0.1:8000/comments/comments/add", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            user_id: userId,
            organization_id: organizationId,
            day: activeDay,
            date: formattedDate,
            comment: message,
            role: user.role,
            auth_id: userId
          })
        });
        setMessage("");
        fetchComments();
    };

    const [comments, setComments] = useState([]);
    const [refreshingComments, setRefreshingComments] = useState(false);

    const fetchComments = async () => {
      setRefreshingComments(true);
      try {
        const userId = user.role === 2
          ? activeClient?.user_id
          : user.user_id;

        const organizationId = user.role === 2
          ? activeClient?.organization_id
          : user.organization_id;

        const res = await fetch(
          `http://127.0.0.1:8000/comments/comments/${userId}/${organizationId}/${activeDay}?date=${formattedDate}`
        );

        const result = await res.json();
        console.log("Comments Fetch", result);
        setComments(result.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setRefreshingComments(false);
      }
    };

    // useEffect(() => {
    //   if (!activeDay) return;

    //   let isMounted = true;

    //   const fetchLoop = async () => {
    //     if (!isMounted) return;

    //     await fetchComments();
    //     setTimeout(fetchLoop, 3000); // 🔥 3 sec (better)
    //   };

    //   fetchLoop();

    //   return () => {
    //     isMounted = false;
    //   };
    // }, [activeDay]);

    // Fetch comments once when day/client changes (manual refresh via button)
    useEffect(() => {
      if (!activeDay) return;
      fetchComments();
    }, [activeDay, userId, organizationId]);

    useEffect(() => {
      const chatBox = chatBoxRef.current;

      if (chatBox) {
        chatBox.scrollTop = chatBox.scrollHeight; // 🔥 PERFECT FIX
      }
    }, [comments]);

return(

  <>
    
    <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-2 p-2">

      <div className="text-left">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-indigo-700 hover:text-blue-800 transition">
          ← Back
        </button>
      </div>

      <div className="text-center">
        <h1 className="text-3xl font-bold text-indigo-700 tracking-tight">
          Upload Your Assets
        </h1>
        <p className="text-gray-500 mt-2 text-md">
          Manage your photos & documents day by day.
        </p>
      </div>

      <div className="text-left md:text-right">
          <p className="text-sm text-gray-500">Selected Date</p>
          <h2 className="text-lg font-semibold text-indigo-700">
            {currentDate.toLocaleDateString("en-US", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h2>
      </div>

    </div>
    
    <div className="bg-white rounded-2xl shadow-xl sm:p-5 md:p-8 border border-gray-100 my-2 ">
      <div className="grid grid-cols-6 md:grid-cols-8 gap-3 sm:gap-5 border-b sm:pb-6 mb-4 sm:mb-5">
        {days.map((day, i) => (
          <button
            key={day}
            onClick={() => setActiveDay(i + 1)} // ✅ correct
            className={`py-2 text-sm font-medium rounded-xl transition-all duration-300
              ${
                activeDay === i + 1   // ✅ correct comparison
                  ? "bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-lg scale-105"
                  : "bg-blue-150 text-gray-700 hover:bg-indigo-300 hover:shadow"
              }`}
          >
            {day}
          </button>
        ))}
      </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 🔹 LEFT BLOCK */}
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <h3 className="flex items-center gap-2 font-semibold text-gray-800 text-lg">
                <Images size={22} />
                Photos / Images
              </h3>

              <button
                onClick={() => {
                  window.open(
                    `http://127.0.0.1:8000/taskassests/download-zip/${userId}/${organizationId}/${activeDay}`
                  );
                }}
                className="flex items-center gap-1 text-sm bg-black text-white px-3 py-1.5 rounded hover:bg-gray-800"
              >
                <Download size={16} />
              </button>
            </div>

            {/* Upload */}
            <label className="w-full cursor-pointer border border-indigo-200 bg-indigo-50 text-indigo-600 py-3 rounded-lg font-medium hover:bg-indigo-100 transition mb-5 flex items-center justify-center">
              + Add Photos / Images
              <input type="file" accept="image/*" onChange={handleImageChange} multiple className="hidden"
              />
            </label>

            {/* 🔥 IMAGES GRID (ab sahi jagah pe) */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {selectedImages.map((item, index) => (
                <div
                  key={index}
                  className="bg-white border rounded-lg overflow-hidden shadow hover:shadow-md transition"
                >
                  <div className="relative">
                    <img
                      src={item.url}
                      alt={item.name}
                      className="h-28 w-full object-cover"
                    />
                    <span className="absolute top-2 left-2 bg-blue-500 text-white text-[11px] px-2 py-0.5 rounded">
                      Draft
                    </span>
                    <button
                      onClick={() =>
                        setSelectedImages(selectedImages.filter((_, i) => i !== index))
                      }
                      className="absolute top-2 right-2 bg-white p-1 rounded-full shadow hover:bg-red-50"
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </div>

                  <p className="text-xs text-center py-2 text-gray-600 truncate px-2">
                    {item.name}
                  </p>
                </div>
              ))}
            </div>

           <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[350px] overflow-y-auto">
              {filteredPhotos.map((item) => {
                const status = Number(item.approval_status ?? 0);
                return (
                  <div
                    key={item.id}
                    className={`bg-white border rounded-lg overflow-hidden shadow transition
                      ${status === 1 ? "border-green-500" :
                        status === 2 ? "border-red-500" :
                        "border-gray-200"}
                    `}
                  >

                    {/* IMAGE */}
                    <div className="relative">
                      <img
                        src={item.file}
                        className="h-28 w-full object-cover cursor-pointer"
                        onClick={() => setPreviewImage(item.file)}
                      />

                      {/* 🗑 DELETE (ADMIN ONLY) */}
                      {role === 2 && (
                        <button
                          onClick={() => handleDeleteFromDB(item.id)}
                          className="absolute bottom-2 right-2 bg-white p-1 rounded-full shadow hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </button>
                      )}
                    </div>

                    {/* STATUS */}
                    <p className="text-center text-sm font-medium py-1">
                      {status === 0 && "🟡 Pending"}
                      {status === 1 && "🟢 Approved"}
                      {status === 2 && "🔴 Rejected"}
                    </p>

                    {/* ✔ APPROVE / ❌ REJECT (CLIENT ONLY) */}
                    {role !== 2 && (
                      <div className="flex gap-2 justify-center pb-2">

                        <button
                          onClick={() => approveImage(item.id)}
                          className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600"
                        >
                          <Check size={16} className="text-white" />
                        </button>

                        <button
                          onClick={() => rejectImage(item.id)}
                          className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                        >
                         <X size={16} className="text-white" />
                        </button>

                      </div>
                    )}

                  </div>
                );
              })}
            </div>

            {previewImage && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                  
                  {/* Close button */}
                  <button className="absolute top-5 right-5 text-white text-2xl" onClick={() => setPreviewImage(null)}>
                    ✕
                  </button>

                  {/* Image */}
                  <img src={previewImage} className="max-h-[90%] max-w-[90%] rounded-lg shadow-lg"/>

                  {/* Download button */}
                  {/* <a href={previewImage} download="image.png" className="absolute bottom-5 bg-white px-4 py-2 rounded shadow">
                    Download
                  </a> */}

                  <a
                    href={`http://127.0.0.1:8000/taskassests/download/${previewImage.split("/").pop()}`}
                    className="absolute bottom-5 bg-white px-4 py-2 rounded shadow"
                  >
                    Download
                  </a>

                </div>
              )}

          </div>

          {/* 🔹 RIGHT BLOCK */}
          <div>
            <h3 className="font-medium text-gray-700 mb-4 text-lg">
              📂 Documents & Files
            </h3>

             <label className="w-full cursor-not-allowed border border-gray-200 bg-gray-100 text-gray-400 py-3 rounded-lg font-medium opacity-60 transition mb-5 flex items-center justify-center">
               + Add Files / Documents (Disabled)
              <input type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                onChange={handleFileChange}
                disabled
                className="hidden"
                id="fileUpload"
              />
            </label>

              <div className="space-y-3 max-h-[350px] overflow-y-auto">

                {selectedDocs.map((doc, index) => (
                  <div
                    key={`preview-${index}`}
                    className="flex items-center justify-between border rounded-lg px-4 py-2 bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      {/* ICON */}
                      <span className="text-xl">
                        {doc.name.endsWith(".pdf") ? <FileText size={20}/> :
                        doc.name.endsWith(".xlsx") ? <FileSpreadsheet size={20} /> :
                        doc.name.endsWith(".docx") ? <File size={20} /> :
                        "📄"}
                      </span>

                      {/* NAME */}
                      <p className="text-sm text-gray-700 font-medium">
                        {doc.name}
                      </p>
                      <span className="text-[11px] bg-blue-600 text-orange-100 px-2 py-0.5 rounded">
                        Draft
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* SIZE */}
                      <span className="text-xs text-gray-500">
                        {doc.size}
                      </span>

                      {/* DELETE */}
                      <button
                        onClick={() =>
                          setSelectedDocs(selectedDocs.filter((_, i) => i !== index))
                        }
                        className="text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                {/* 🔥 API FILES */}
                {filteredFiles.map((file, index) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between border rounded-lg px-4 py-2 bg-white shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">
                        {file.type === "pdf" ?  <FileText size={20} />  :
                        file.type === "excel" ? <FileSpreadsheet size={20} /> :
                        <File size={20} />}
                      </span>

                      <p className="text-sm text-gray-700 font-medium">
                        {file.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-xs text-gray-500">
                      </span>

                      {/* <a
                        href={file.url}
                        target="_blank"
                        className="text-blue-500 text-xs"
                      >
                        View
                      </a> */}

                      <a
                        href={file.url}
                        download={file.name}
                        className="text-black-600 text-xs"
                      >
                        <Download size={16} />
                      </a>

                  
                      {role === 2 && (
                        <button
                          onClick={() => handleDeleteFile(file.id)}
                          className="bottom-2 bg-white rounded-full shadow hover:bg-red-50"
                        >
                          <Trash2 size={16} className="text-red-500 cursor-pointer" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

              </div>
            
          </div>
        </div>

        <div className="border-t mt-5 pt-6 text-center">

          {/* ================= CLIENT SIDE ================= */}
          {role === 1 && (
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">

              {(() => {
                const currentStatus = statusMap[activeDay];

                return (
                  <>
                    {/* Submit Button */}
                    <button
                      onClick={handleSubmit}
                      disabled={currentStatus === 3}
                      className={`w-full sm:w-auto px-6 py-2 rounded-lg shadow transition cursor-pointer
                        ${
                          currentStatus === 3
                            ? "bg-gray-400 text-white cursor-not-allowed"
                            : "bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:opacity-90"
                        }`}
                    >
                      Submit Assets
                    </button>

                    {/* Client Approval */}
                    {currentStatus === 2 ? (
                      <button
                        onClick={handleClientStatusChange}
                        className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 cursor-pointer"
                      >
                        Approve (Client Side)
                      </button>
                    ) : currentStatus === 3 ? (
                      <button
                        disabled
                        className="w-full sm:w-auto bg-green-500 text-white px-6 py-2 rounded-lg shadow"
                      >
                        Approved ✅
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full sm:w-auto bg-gray-400 text-white px-6 py-2 rounded-lg shadow"
                      >
                        Waiting for Admin
                      </button>
                    )}
                  </>
                );
              })()}

            </div>
          )}

          {/* ================= ADMIN SIDE ================= */}
          {role === 2 && (
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4 mt-4">

              {(() => {
                const currentStatus = statusMap[activeDay];

                return (
                  <>
                    <button
                      onClick={handleSubmit}
                      className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 cursor-pointer"
                    >
                      Submit Assets
                    </button>

                    {currentStatus === 1 ? (
                      <button
                        onClick={handleAdminStatusChange}
                        className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 cursor-pointer"
                      >
                        Approval to Client
                      </button>
                    ) : currentStatus === 2 ? (
                      <button
                        disabled
                        className="w-full sm:w-auto bg-gray-400 text-white px-6 py-2 rounded-lg shadow"
                      >
                        Wait for Client Approval
                      </button>
                    ) : currentStatus === 3 ? (
                      <button
                        disabled
                        className="w-full sm:w-auto bg-green-500 text-white px-6 py-2 rounded-lg shadow"
                      >
                        Approved ✅
                      </button>
                    ) : null}
                  </>
                );
              })()}

            </div>
          )}

        </div>


      <div className="mt-8 sm:mt-10 border-t pt-5 sm:pt-6">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-700">
            Day {activeDay} Discussion
          </h3>
          <button
            type="button"
            onClick={fetchComments}
            disabled={refreshingComments}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-100 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshingComments ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* CHAT BOX */}
        <div
          id="chatBox"
          ref={chatBoxRef}
          className="bg-gradient-to-b from-gray-50 to-white rounded-2xl p-3 sm:p-4 h-[250px] sm:h-[320px] md:h-[350px] overflow-y-auto flex flex-col gap-3 shadow-inner border"
        >

          {comments.length === 0 && (
            <p className="text-gray-400 text-sm text-center mt-10 sm:mt-20">
              No comments yet
            </p>
          )}

          {comments.map((c, i) => (
            <div
              key={i}
              className={`flex ${Number(c.role) === 2 ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] px-3 sm:px-4 py-2 rounded-2xl text-xs sm:text-sm break-words shadow
                  ${
                    Number(c.role) === 2
                      ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-br-none"
                      : "bg-white border text-gray-800 rounded-bl-none"
                  }`}
              >
                {c.comment}

                <div className="text-[9px] sm:text-[10px] opacity-70 mt-1 text-right">
                  {new Date(c.time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          ))}

        </div>

        {/* INPUT AREA */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-3 sm:mt-4">

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Write comment for Day ${activeDay}...`}
            className="flex-1 border border-gray-300 rounded-full px-4 sm:px-5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 shadow-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
          />

          <button
            onClick={handleSend}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-5 sm:px-6 py-2 rounded-full shadow hover:opacity-90 transition active:scale-95"
          >
            Send
          </button>

        </div>

      </div>

    </div>

  </>
)

}
