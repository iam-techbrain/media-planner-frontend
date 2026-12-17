import { useState, useEffect, useRef  } from "react";
import { useParams } from "react-router-dom";
import { Trash2 , FileText, FileSpreadsheet, File, Download, Images  } from "lucide-react"; 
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
      try {
        // 📸 Images upload
        for (let img of selectedImages) {
          const formData = new FormData();

          formData.append("organization_id", organizationId);
          formData.append("user_id", userId);
          formData.append("day", activeDay);
          formData.append("date", formattedDate);
          formData.append("file_type", "image"); // 🔥 important
          formData.append("file", img.file);     // 🔥 direct file

          await fetch("http://127.0.0.1:8000/taskassests/upload", {
            method: "POST",
            body: formData,
          });
        }

        // 📂 Documents upload
        for (let f of selectedDocs) {
          const formData = new FormData();

          formData.append("organization_id", organizationId);
          formData.append("user_id", userId);
          formData.append("day", activeDay);

          const name = f.file.name.toLowerCase();

          let type = "";

          if (name.endsWith(".pdf")) type = "pdf";
          else if (name.endsWith(".doc") || name.endsWith(".docx")) type = "doc";
          else if (name.endsWith(".xls") || name.endsWith(".xlsx")) type = "excel";

          formData.append("file_type", type); // 🔥 important
          formData.append("file", f.file);    // 🔥 direct file

          await fetch("http://127.0.0.1:8000/taskassests/upload", {
            method: "POST",
            body: formData,
          });
        }

        await loadAssets();

        setSelectedImages([]);
        setSelectedDocs([]);

        toast.success("All assets uploaded")

      } catch (err) {
        console.error(err);
      }
    };

  const [photos, setPhotos] = useState([]);
  const filteredPhotos = photos.filter(
    item => item.day === activeDay
  );

  const [files, setFiles] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const filteredFiles = files.filter(
    (item) => item.day === activeDay
  );

  // ZIP maker
  const downloadAllImages = async () => {
    const zip = new JSZip();

    const images = filteredPhotos.filter(item => item.file);

    for (let i = 0; i < images.length; i++) {
      const img = images[i];

      // base64 ko blob me convert karo
      const response = await fetch(img.file);
      const blob = await response.blob();

      zip.file(`image_${i + 1}.png`, blob);
    }

    // zip generate
    const content = await zip.generateAsync({ type: "blob" });

    saveAs(content, "images.zip");
  };

  // ✅ API function
  const userId = user.role === 2
    ? activeClient?.user_id
    : user.user_id;

  const organizationId = user.role === 2
    ? activeClient?.organization_id
    : user.organization_id;
  const fetchAssets = async () => {
    try {
      if (user.role === 2 && (!userId || !organizationId)) {
        console.log("⚠️ Admin but no client selected");
        return;
      }

      const res = await fetch(
        `http://127.0.0.1:8000/taskassests/tasks/${userId}/${organizationId}`
      );

      const result = await res.json();

      console.log("FULL RESPONSE 👉", result);

      return result.data; // ✅ only data return

    } catch (err) {
      console.error(err);
    }
  };

    // ✅ load function
    const loadAssets = async () => {
    const data = await fetchAssets();

    if (data) {
      // 📸 images
      const images = data.filter(item => item.file_type === "image");
      setPhotos(images);

      // 📂 documents
      const docs = data
        .filter(item => item.file_type !== "image")
        .map(item => ({
          id: item.id,
          name: `${item.file_type.toUpperCase()}_${item.id}`,
          type: item.file_type, // pdf / doc / excel
          url: item.file,   // 🔥 important
          day: item.day,
        }));

      setFiles(docs);
    }
  };

    // ✅ useEffect (top level pe)
    useEffect(() => {
      loadAssets();
    }, []);

    // Delete Image Assets 
    const handleDeleteFromDB = async (id) => {
    if (!window.confirm("Delete this image permanently?")) return;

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
        toast.success("Image deleted");

        // 🔥 UI update (VERY IMPORTANT)
        await loadAssets();

      } else {
        toast.error("Delete failed");
      }

    } catch (err) {
      console.error(err);
      toast.error("Server error");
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
      `http://127.0.0.1:8000/taskassests/daywisestatus/${userId}/${organizationId}/${activeDay}`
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
const fetchComments = async () => {

  const userId = user.role === 2
    ? activeClient?.user_id
    : user.user_id;

  const organizationId = user.role === 2
    ? activeClient?.organization_id
    : user.organization_id;

  const res = await fetch(
    `http://127.0.0.1:8000/comments/comments/${userId}/${organizationId}/${activeDay}`
  );

  const result = await res.json();

  setComments(result.data || []);
};

// useEffect(() => {
//   fetchComments();
// }, [activeDay, activeClient]);

// useEffect(() => {
//   fetchComments();

//   const interval = setInterval(() => {
//     fetchComments();
//   }, 2000); // 🔥 2 sec

//   return () => clearInterval(interval);
// }, [activeDay]);

useEffect(() => {
  if (!activeDay) return;

  let isMounted = true;

  const fetchLoop = async () => {
    if (!isMounted) return;

    await fetchComments();
    setTimeout(fetchLoop, 3000); // 🔥 3 sec (better)
  };

  fetchLoop();

  return () => {
    isMounted = false;
  };
}, [activeDay]);

useEffect(() => {
  const chatBox = chatBoxRef.current;

  if (chatBox) {
    chatBox.scrollTop = chatBox.scrollHeight; // 🔥 PERFECT FIX
  }
}, [comments]);

  return (
    
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-3">
    
      {/* HEADER */}
      <div className="flex items-center justify-between">
        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition"
        >
          ← Back
        </button>

        {/* Current Date */}
        <div className="text-right">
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



      {/* HEADER */}
      <div className="text-center mb-1">
        <h1 className="text-4xl font-bold text-indigo-700 tracking-tight">
          Upload Your Assets
        </h1>
        <p className="text-gray-500 mt-2 text-lg">
          Manage your photos & documents day by day.
        </p>
      </div>

      {/* CARD */}
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">

        {/* TABS */}
        <div className="grid grid-cols-8 gap-5 border-b pb-6 mb-8">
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

        {/* MAIN GRID */}
        <div className="grid grid-cols-2 gap-8">

          {/* LEFT SIDE */}
          <div>
            <div className="flex items-center justify-between mb-4">

              {/* Left side */}
              <h3 className="flex items-center gap-2 font-semibold text-gray-800 text-lg">
                <Images size={22} />
                Photos / Images
              </h3>

              {/* Right side (Download All) */}
              <button
                onClick={downloadAllImages}
                className="flex items-center gap-1 text-sm bg-black text-white px-3 py-1.5 rounded hover:bg-gray-800"
              >
                <Download size={16} />
              </button>

            </div>

            <label className="w-full cursor-pointer border border-indigo-200 bg-indigo-50 text-indigo-600 py-3 rounded-lg font-medium hover:bg-indigo-100 transition mb-5 flex items-center justify-center">
              + Add Photos / Images
              <input type="file" accept="image/*" onChange={handleImageChange} multiple className="hidden"/>
            </label>

            {/* Preview Selected Image */}
            <div className="grid grid-cols-3 gap-5">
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
                    <button
                      onClick={() =>
                        setSelectedImages(selectedImages.filter((_, i) => i !== index))
                      }
                      className="absolute bottom-2 right-2 bg-white p-1 rounded-full shadow hover:bg-red-50"
                    >
                      <Trash2 size={16} className="text-red-500 cursor-pointer" />
                    </button>
                  </div>
                  <p className="text-xs text-center py-2 text-gray-600">{item.name}</p>
                </div>
              ))}
            </div>

              <div className="grid grid-cols-3 gap-5">
                {filteredPhotos.filter(item => item.file).map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border rounded-lg overflow-hidden shadow hover:shadow-md transition"
                  >
                    <div className="relative">
                      
                      <img
                        src={item.file}
                        className="h-28 w-full object-cover cursor-pointer" onClick={() => setPreviewImage(item.file)}/>

                      {/* 🔥 SAME POSITION DELETE ICON */}
                      {role === 2 && (
                      <button
                        onClick={() => handleDeleteFromDB(item.id)}
                        className="absolute bottom-2 right-2 bg-white p-1 rounded-full shadow hover:bg-red-50"
                      >
                        <Trash2 size={16} className="text-red-500 cursor-pointer" />
                      </button>
                      )}

                    </div>

                    <p className="text-xs text-center py-2 text-gray-600">
                      {item.name || "Image"}
                    </p>

                  </div>
                ))}
              </div>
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
              <a href={previewImage} download="image.png" className="absolute bottom-5 bg-white px-4 py-2 rounded shadow">
                Download
              </a>

            </div>
          )}

          {/* RIGHT SIDE */}
          <div>
            <h3 className="font-medium text-gray-700 mb-4 text-lg">
              📂 Documents & Files
            </h3>

             <label className="w-full cursor-pointer border border-indigo-200 bg-indigo-50 text-indigo-600 py-3 rounded-lg font-medium hover:bg-indigo-100 transition mb-5 flex items-center justify-center">
               + Add Files / Documents 
              <input type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="fileUpload"
              />
            </label>

              <div className="space-y-3">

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

        {/* DIVIDER */}

       <div className="border-t mt-10 pt-6 text-center">

          {/* ================= CLIENT SIDE ================= */}
          {role === 1 && (
            <div className="flex justify-center gap-4 mt-6">

              {/* 🔥 CURRENT DAY STATUS */}
              {(() => {
                const currentStatus = statusMap[activeDay];

                return (
                  <>
                    {/* Submit Button */}
                    <button
                      onClick={handleSubmit}
                      disabled={currentStatus === 3}
                      className={`px-6 py-2 rounded-lg shadow transition
                        ${currentStatus === 3 
                          ? "bg-gray-400 text-white cursor-not-allowed" 
                          : "bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:opacity-90 cursor-pointer"
                        }`}
                    >
                      Submit Assets
                    </button>

                    {/* Client Approval Logic */}
                    {currentStatus === 2 ? (
                      <button
                        onClick={handleClientStatusChange}
                        className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 transition cursor-pointer"
                      >
                        Approve (Client Side)
                      </button>
                    ) : currentStatus === 3 ? (
                      <button
                        disabled
                        className="bg-green-500 text-white px-6 py-2 rounded-lg shadow cursor-not-allowed"
                      >
                        Approved ✅
                      </button>
                    ) : (
                      <button
                        disabled
                        className="bg-gray-400 text-white px-6 py-2 rounded-lg shadow cursor-not-allowed"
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
            <div className="flex justify-center gap-4 mt-6">

              {(() => {
                const currentStatus = statusMap[activeDay];

                return (
                  <>
                    {/* Submit */}
                    <button
                      onClick={handleSubmit}
                      className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 transition cursor-pointer"
                    >
                      Submit Assets
                    </button>

                    {/* Admin Approval Logic */}
                    {currentStatus === 1 ? (
                      <button
                        onClick={handleAdminStatusChange}
                        className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-6 py-2 rounded-lg shadow hover:opacity-90 transition cursor-pointer"
                      >
                        Approval to Client
                      </button>
                    ) : currentStatus === 2 ? (
                      <button
                        disabled
                        className="bg-gray-400 text-white px-6 py-2 rounded-lg shadow cursor-not-allowed"
                      >
                        Wait for Client Approval
                      </button>
                    ) : currentStatus === 3 ? (
                      <button
                        disabled
                        className="bg-green-500 text-white px-6 py-2 rounded-lg shadow cursor-not-allowed"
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
    
      </div>





      <div className="mt-10 border-t pt-6">

  {/* HEADER */}
  <h3 className="text-lg font-semibold mb-4 text-gray-700">
    Day {activeDay} Discussion
  </h3>

  {/* CHAT BOX */}
  <div
    id="chatBox" ref={chatBoxRef}
    className="bg-gradient-to-b from-gray-50 to-white rounded-2xl p-4 h-80 overflow-y-auto flex flex-col gap-3 shadow-inner border"
  >

    {comments.length === 0 && (
      <p className="text-gray-400 text-sm text-center mt-20">
        No comments yet
      </p>
    )}

    {comments.map((c, i) => (
      <div
        key={i}
        className={`flex ${Number(c.role) === 2 ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm break-words shadow
            ${Number(c.role) === 2
              ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-br-none"
              : "bg-white border text-gray-800 rounded-bl-none"
            }`}
        >
          {c.comment}

          <div className="text-[10px] opacity-70 mt-1 text-right">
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
  <div className="flex gap-3 mt-4 items-center">

    <input
      type="text"
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      placeholder={`Write comment for Day ${activeDay}...`}
      className="flex-1 border border-gray-300 rounded-full px-5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 shadow-sm"
      onKeyDown={(e) => {
        if (e.key === "Enter") handleSend(); // 🔥 enter send
      }}
    />

    <button
      onClick={handleSend}
      className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-6 py-2 rounded-full shadow hover:opacity-90 transition active:scale-95"
    >
      Send
    </button>

  </div>

</div>


    </div>
  );
}
