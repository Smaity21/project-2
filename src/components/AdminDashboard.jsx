import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

// ============================================================================
// UTILITY 1: DYNAMIC IMAGE COMPRESSOR (TARGET SIZE BASED)
// ============================================================================
const compressImage = (file, maxSizeMB = 6, maxWidth = 1920) => {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) { resolve(file); return; }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width; let height = img.height;
        if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        let quality = 0.9;
        
        const attemptCompress = () => {
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => {
            if (!blob) { resolve(file); return; }
            if (blob.size > maxSizeBytes && quality > 0.1) {
              quality -= 0.1;
              attemptCompress();
            } else {
              const newFileName = file.name.replace(/\.[^/.]+$/, ".jpg");
              const compressedFile = new File([blob], newFileName, { type: 'image/jpeg', lastModified: Date.now() });
              const finalFile = compressedFile.size < file.size ? compressedFile : file;
              
              const origMB = (file.size / (1024 * 1024)).toFixed(2);
              const finalMB = (finalFile.size / (1024 * 1024)).toFixed(2);
              console.log(`📸 Compression [${file.name}]:\n📉 Before: ${origMB} MB\n📊 After: ${finalMB} MB\n🎯 Target: Max ${maxSizeMB} MB`);
              
              resolve(finalFile);
            }
          }, 'image/jpeg', quality);
        };
        attemptCompress();
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
};

// ============================================================================
// UTILITY 2: SECURE SUPABASE IMAGE DELETER
// ============================================================================
const deleteSupabaseImage = async (url) => {
  if (!url || url.includes('placeholder.com')) return;
  try {
    const fileName = url.split('/').pop();
    await supabase.storage.from('nss-images').remove([fileName]);
  } catch (error) {
    console.error("Error deleting old image:", error);
  }
};

// ============================================================================
// UTILITY 3: GET INITIALS FOR AVATAR
// ============================================================================
export const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// ============================================================================
// UTILITY 4: DEBOUNCE HOOK FOR SEARCH INPUT
// ============================================================================
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
    return () => { clearTimeout(handler); };
  }, [value, delay]);
  return debouncedValue;
};

// ============================================================================
// SECTION 1: VOLUNTEERS MANAGER
// ============================================================================
const VolunteersManager = ({ setIsDirty }) => {
  const [volunteers, setVolunteers] = useState([]);
  const [totalVolunteers, setTotalVolunteers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedVol, setSelectedVol] = useState(null);

  // Edit States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [editImageFile, setEditImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [removeImage, setRemoveImage] = useState(false);

  // Delete Confirmation States
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [filterBloodGroup, setFilterBloodGroup] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => { setIsDirty(isEditingProfile); }, [isEditingProfile, setIsDirty]);
  
  // Re-fetch data when search, filter, or page changes
  useEffect(() => {
    fetchVolunteers(currentPage, debouncedSearchTerm, filterBloodGroup);
  }, [currentPage, debouncedSearchTerm, filterBloodGroup]);

  const fetchVolunteers = async (page, search, bloodGroup) => {
    setLoading(true);
    try {
      let query = supabase.from('registrations').select('*', { count: 'exact' });

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%,roll_no.ilike.%${search}%`);
      }
      if (bloodGroup) {
        query = query.eq('blood_group', bloodGroup);
      }

      const from = (page - 1) * rowsPerPage;
      const to = from + rowsPerPage - 1;
      query = query.range(from, to).order('id', { ascending: false });

      const { data, error, count } = await query;
      if (error) throw error;

      setVolunteers(data || []);
      setTotalVolunteers(count || 0);
    } catch (err) { console.error("Error fetching volunteers:", err); } finally { setLoading(false); }
  };

  const exportToCSV = () => {
    if (volunteers.length === 0) return alert("No data available to export!");
    const headers = ["ID", "Full Name", "Department", "Semester", "Roll No", "Phone", "WhatsApp", "Email", "Blood Group", "Gender", "DOB", "Address"];
    const csvRows = volunteers.map(vol => [
      vol.id, `"${vol.full_name || ''}"`, `"${vol.department || ''}"`, `"${vol.semester || ''}"`, `"${vol.roll_no || ''}"`,
      `"${vol.phone || ''}"`, `"${vol.whatsapp || ''}"`, `"${vol.email || ''}"`, `"${vol.blood_group || ''}"`, `"${vol.gender || ''}"`,
      `"${vol.dob || ''}"`, `"${vol.current_address ? vol.current_address.replace(/"/g, '""') : ''}"`
    ].join(','));
    const csvString = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url;
    link.setAttribute('download', `NSS_Volunteers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const openEditMode = () => {
    setEditFormData({ ...selectedVol });
    setEditImageFile(null);
    setRemoveImage(false);
    setIsEditingProfile(true);
  };

  const handleEditInputChange = (e) => setEditFormData({ ...editFormData, [e.target.name]: e.target.value });

  const handleUpdateVolunteer = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let updatedPhotoUrl = selectedVol.photo_url;
      
      if (removeImage && updatedPhotoUrl) {
        await deleteSupabaseImage(selectedVol.photo_url);
        updatedPhotoUrl = null;
      } else if (editImageFile) {
        if (selectedVol.photo_url) await deleteSupabaseImage(selectedVol.photo_url);
        const compressed = await compressImage(editImageFile, 2, 800); // Max 2MB for volunteers
        const fileExt = compressed.name.split('.').pop();
        const fileName = `registration-${Date.now()}.${fileExt}`;
        await supabase.storage.from('nss-images').upload(fileName, compressed);
        updatedPhotoUrl = supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl;
      }
      const finalData = { ...editFormData, photo_url: updatedPhotoUrl };
      const { error } = await supabase.from('registrations').update(finalData).eq('id', selectedVol.id);
      if (error) throw error;

      alert("Volunteer Profile Updated Successfully!");
      setIsEditingProfile(false);
      setSelectedVol(finalData);
      fetchVolunteers(currentPage, debouncedSearchTerm, filterBloodGroup);
    } catch (err) { alert("Failed to update volunteer."); } finally { setSaving(false); }
  };

  const handleDeleteVolunteer = async () => {
    // Confirmation is now handled by the modal's disabled button state
    try {
      // Step 1: Delete the user's profile picture from storage first.
      await deleteSupabaseImage(selectedVol.photo_url);

      // Step 2: Delete the user from the authentication system.
      // This will also automatically delete their profile from the 'registrations' table
      // because of the 'ON DELETE CASCADE' we set up on the database.
      const { error: authError } = await supabase.auth.admin.deleteUser(selectedVol.id);
      if (authError) {
        // If this fails, the user might have a deleted image but still exist.
        // This is an edge case, but the error message helps.
        throw new Error(`Could not delete user from auth system: ${authError.message}`);
      }

      alert("Volunteer and all associated data have been completely removed.");
      setShowDeleteConfirm(false);
      setSelectedVol(null);
      fetchVolunteers(currentPage, debouncedSearchTerm, filterBloodGroup);
    } catch (err) {
      console.error("Deletion Error:", err);
      alert(`Failed to delete volunteer completely: ${err.message}`);
    } finally {
      // Ensure the modal is always closed
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md border-t-4 border-red-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">Volunteers</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Showing {volunteers.length} of <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded shadow-sm">{totalVolunteers}</span>
          </p>
        </div>
        <button onClick={exportToCSV} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition text-sm whitespace-nowrap">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg> Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5 bg-gray-50 p-3 rounded-xl border border-gray-100">
        <div className="flex-1 relative">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input type="text" placeholder="Search Name, Phone or Roll..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition text-sm" />
        </div>
        <div className="w-full sm:w-40 shrink-0">
          <select value={filterBloodGroup} onChange={(e) => setFilterBloodGroup(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition text-sm cursor-pointer text-gray-700">
            <option value="">All Blood Groups</option><option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="B-">B-</option><option value="AB+">AB+</option><option value="AB-">AB-</option><option value="O+">O+</option><option value="O-">O-</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500 font-bold animate-pulse">Loading volunteers...</div>
      ) : volunteers.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
          <p className="text-gray-500 font-medium">No volunteers found matching your search.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-100">
          <table className="w-full text-left border-collapse bg-white whitespace-nowrap">
            <thead>
              <tr className="bg-slate-800 text-white text-sm uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Photo</th>
                <th className="py-3 px-4 font-semibold">Full Name</th>
                <th className="py-3 px-4 font-semibold">Dept & Sem</th>
                <th className="py-3 px-4 font-semibold">Contact</th>
                <th className="py-3 px-4 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 text-sm">
              {volunteers.map((vol, index) => (
                <tr key={vol.id} className={`border-b border-gray-100 hover:bg-red-50 transition ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                  <td className="py-2 px-4">
                    {vol.photo_url ? (
                      <img src={vol.photo_url} alt="Profile" className="w-10 h-10 rounded-full object-cover border-2 border-red-200 shadow-sm" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center text-slate-700 font-extrabold shadow-sm tracking-widest text-xs">
                        {getInitials(vol.full_name)}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-gray-800">{vol.full_name}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium">{vol.department}</p>
                    <p className="text-xs text-blue-600 font-semibold">{vol.semester} Sem</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-800">{vol.phone}</p>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button onClick={() => { setSelectedVol(vol); setIsEditingProfile(false); }} className="bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 font-bold py-1.5 px-4 rounded-lg transition text-xs shadow-sm">
                      Manage Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {!loading && totalVolunteers > rowsPerPage && (
        <div className="flex justify-between items-center mt-6">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-4 py-2 text-sm font-bold text-white bg-slate-600 rounded-lg disabled:bg-slate-300 disabled:cursor-not-allowed">
            Previous
          </button>
          <span className="text-sm font-semibold text-gray-600">Page {currentPage} of {Math.ceil(totalVolunteers / rowsPerPage)}</span>
          <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage * rowsPerPage >= totalVolunteers} className="px-4 py-2 text-sm font-bold text-white bg-slate-600 rounded-lg disabled:bg-slate-300 disabled:cursor-not-allowed">
            Next
          </button>
        </div>
      )}

      {showDeleteConfirm && selectedVol && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[250] p-4 animate-fade-in-up">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-center border-t-4 border-red-500">
            <h3 className="text-xl font-extrabold text-red-600 mb-2">Confirm Deletion</h3>
            <p className="text-sm text-gray-600 mb-4">
              This action is irreversible. To confirm, please type the full name of the volunteer: <br/>
              <strong className="font-bold text-gray-900 mt-1 block">{selectedVol.full_name}</strong>
            </p>
            <input
              type="text"
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-center mb-4 focus:ring-2 focus:ring-red-500 outline-none"
              placeholder="Type the name here"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-800 font-bold rounded-xl hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteVolunteer}
                disabled={deleteConfirmInput !== selectedVol.full_name}
                className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl transition disabled:bg-red-300 disabled:cursor-not-allowed"
              >
                Confirm & Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedVol && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[200] p-4 animate-fade-in-up">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-slate-900 p-4 shrink-0 flex justify-between items-center text-white border-b-4 border-red-500">
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2 truncate">
                {isEditingProfile ? "Edit Profile" : "Volunteer Profile"}
              </h3>
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {!isEditingProfile && (
                  <>
                    <button onClick={openEditMode} className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] sm:text-xs font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg transition shadow-sm whitespace-nowrap">Edit</button>
                    <button onClick={() => { setDeleteConfirmInput(''); setShowDeleteConfirm(true); }} className="bg-red-600 hover:bg-red-500 text-white text-[11px] sm:text-xs font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg transition shadow-sm whitespace-nowrap">Delete</button>
                  </>
                )}
                <button onClick={() => { setSelectedVol(null); setIsEditingProfile(false); }} className="text-gray-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full p-1.5 transition ml-1 sm:ml-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1 bg-gray-50">
              {!isEditingProfile ? (
                <>
                  <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start bg-white p-5 rounded-xl border border-gray-100 shadow-sm mb-6">
                    <div className="shrink-0 relative">
                      {selectedVol.photo_url ? (
                        <img src={selectedVol.photo_url} alt="Profile" className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white shadow-md bg-gray-100" />
                      ) : (
                        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-md bg-slate-200 flex items-center justify-center">
                          <span className="text-slate-500 font-extrabold text-4xl sm:text-5xl tracking-widest">{getInitials(selectedVol.full_name)}</span>
                        </div>
                      )}
                    </div>
                    <div className="text-center sm:text-left flex-1 w-full">
                      <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-1">{selectedVol.full_name}</h2>
                      <p className="text-blue-600 font-bold bg-blue-50 inline-block px-3 py-1 rounded-lg text-xs sm:text-sm mb-2">{selectedVol.department} • {selectedVol.semester} Sem</p>
                      <p className="text-gray-500 text-xs sm:text-sm font-semibold uppercase tracking-wider mb-3">Roll No: <span className="text-gray-800">{selectedVol.roll_no}</span></p>
                      <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                        <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center">
                          <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 21.5c3.59 0 6.5-2.91 6.5-6.5 0-4-6.5-12-6.5-12S5.5 11 5.5 15c0 3.59 2.91 6.5 6.5 6.5z" /></svg>
                          {selectedVol.blood_group || 'N/A'}
                        </span>
                        <span className="bg-purple-100 text-purple-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center">
                          <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                          {selectedVol.gender}
                        </span>
                        <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center">
                          <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          {selectedVol.dob}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                      <h4 className="font-extrabold text-gray-800 mb-3 text-xs sm:text-sm uppercase border-b pb-2">Contact Info</h4>
                      <p className="text-xs sm:text-sm mb-1.5"><span className="text-gray-500 font-medium">Email:</span> <span className="font-bold text-gray-900 break-all">{selectedVol.email}</span></p>
                      <p className="text-xs sm:text-sm mb-1.5"><span className="text-gray-500 font-medium">Phone:</span> <span className="font-bold text-gray-900">{selectedVol.phone}</span></p>
                      <p className="text-xs sm:text-sm mb-1"><span className="text-gray-500 font-medium">WhatsApp:</span> <span className="font-bold text-green-600">{selectedVol.whatsapp || "N/A"}</span></p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                      <h4 className="font-extrabold text-gray-800 mb-3 text-xs sm:text-sm uppercase border-b pb-2">Address</h4>
                      <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{selectedVol.current_address}</p>
                    </div>
                    <div className="md:col-span-2 bg-blue-50/50 p-4 rounded-xl border border-blue-100 shadow-inner">
                      <h4 className="font-extrabold text-blue-900 mb-2 text-xs sm:text-sm uppercase">About / Motivation</h4>
                      <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">"{selectedVol.bio}"</p>
                    </div>
                  </div>
                </>
              ) : (
                <form onSubmit={handleUpdateVolunteer} className="space-y-5">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <div className="w-24 h-24 sm:w-20 sm:h-20 rounded-full overflow-hidden shadow-md border-2 border-slate-100 flex items-center justify-center bg-slate-800 shrink-0">
                      {editImageFile ? (
                        <img src={URL.createObjectURL(editImageFile)} alt="New" className="w-full h-full object-cover" />
                      ) : selectedVol?.photo_url && !removeImage ? (
                        <img src={selectedVol.photo_url} alt="Current" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-bold text-3xl tracking-widest">{getInitials(selectedVol?.full_name)}</span>
                      )}
                    </div>
                    <div className="flex-1 w-full text-center sm:text-left flex flex-col justify-center">
                      <label className="block text-xs font-bold text-gray-700 mb-2">Profile Picture</label>
                      <div className="flex gap-2 items-center justify-center sm:justify-start w-full">
                        <label className="text-xs font-bold text-blue-700 bg-blue-100 hover:bg-blue-200 py-2 px-4 rounded-lg cursor-pointer transition shadow-sm whitespace-nowrap">
                          {(selectedVol?.photo_url || editImageFile) && !removeImage ? 'Change Photo' : 'Add Photo'}
                          <input type="file" accept="image/*" onChange={(e) => { setEditImageFile(e.target.files[0]); setRemoveImage(false); }} className="hidden"/>
                        </label>
                        {(selectedVol?.photo_url || editImageFile) && !removeImage && (
                          <button type="button" onClick={() => { setRemoveImage(true); setEditImageFile(null); }} className="text-xs bg-red-50 text-red-600 font-bold px-4 py-2 rounded-lg hover:bg-red-100 transition shadow-sm whitespace-nowrap">Remove</button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                      <input required name="full_name" value={editFormData.full_name} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Roll No</label>
                      <input required name="roll_no" value={editFormData.roll_no} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Department</label>
                      <input required name="department" value={editFormData.department} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Semester</label>
                      <input required name="semester" value={editFormData.semester} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Phone</label>
                      <input required name="phone" value={editFormData.phone} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">WhatsApp</label>
                      <input required name="whatsapp" value={editFormData.whatsapp} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Blood Group</label>
                      <select name="blood_group" value={editFormData.blood_group} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm">
                        <option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="B-">B-</option><option value="AB+">AB+</option><option value="AB-">AB-</option><option value="O+">O+</option><option value="O-">O-</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">DOB</label>
                      <input type="date" required name="dob" value={editFormData.dob} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm"/>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-700 mb-1">Current Address</label>
                      <textarea required name="current_address" value={editFormData.current_address} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm" rows="2"></textarea>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-gray-700 mb-1">Bio</label>
                      <textarea required name="bio" value={editFormData.bio} onChange={handleEditInputChange} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-sm shadow-sm" rows="2"></textarea>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t shrink-0">
                    <button type="button" onClick={() => setIsEditingProfile(false)} className="w-full sm:w-1/3 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition shadow-sm whitespace-nowrap">Cancel</button>
                    <button type="submit" disabled={saving} className="w-full sm:w-2/3 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-md whitespace-nowrap">{saving ? 'Saving...' : 'Save Changes'}</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// SECTION 2: COMMITTEE MANAGER
// ============================================================================
const CommitteeManager = ({ setIsDirty }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', designation: '', about: '' });
  const [bannerFile, setBannerFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [editingMember, setEditingMember] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: '', designation: '', about: '' });
  const [editImageFile, setEditImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);

  useEffect(() => { setIsDirty(showAddForm || editingMember !== null); }, [showAddForm, editingMember, setIsDirty]);
  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase.from('committee').select('*').order('id', { ascending: true });
      if (error) throw error;
      setMembers(data || []);
    } catch (err) { console.error("Error fetching members:", err); } finally { setLoading(false); }
  };

  const handleAddInputChange = (e) => setNewMember({ ...newMember, [e.target.name]: e.target.value });

  const handleAddMember = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = null;
      if (bannerFile) {
        const compressedFile = await compressImage(bannerFile, 5, 1200); // Max 5MB for committee
        const fileExt = compressedFile.name.split('.').pop();
        const fileName = `committee-${Date.now()}.${fileExt}`;
        await supabase.storage.from('nss-images').upload(fileName, compressedFile);
        imageUrl = supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl;
      }

      const memberData = { ...newMember, image_url: imageUrl };
      const { error } = await supabase.from('committee').insert([memberData]);
      if (error) throw error;

      alert("New Committee Member Added!");
      setNewMember({ name: '', designation: '', about: '' });
      setBannerFile(null);
      setShowAddForm(false);
      fetchMembers();
    } catch (err) { alert("Failed to add member."); } finally { setSaving(false); }
  };

  const openEditModal = (member) => {
    setEditFormData({ name: member.name, designation: member.designation, about: member.about || '' });
    setEditImageFile(null);
    setRemoveImage(false);
    setEditingMember(member);
  };

  const handleEditInputChange = (e) => setEditFormData({ ...editFormData, [e.target.name]: e.target.value });

  const handleUpdateMember = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let updatedImageUrl = editingMember.image_url;
      if (removeImage && updatedImageUrl) {
        await deleteSupabaseImage(editingMember.image_url);
        updatedImageUrl = null;
      } else if (editImageFile) {
        if (editingMember.image_url) await deleteSupabaseImage(editingMember.image_url);
        const compressedFile = await compressImage(editImageFile, 5, 1200); // Max 5MB for committee
        const fileExt = compressedFile.name.split('.').pop();
        const fileName = `committee-edit-${Date.now()}.${fileExt}`;
        await supabase.storage.from('nss-images').upload(fileName, compressedFile);
        updatedImageUrl = supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl;
      }
      const finalUpdates = { ...editFormData, image_url: updatedImageUrl };
      const { error } = await supabase.from('committee').update(finalUpdates).eq('id', editingMember.id);
      if (error) throw error;

      alert("Profile Updated Successfully!");
      setEditingMember(null);
      fetchMembers();
    } catch (err) { alert("Failed to update profile."); } finally { setSaving(false); }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    const member = members.find(m => m.id === id);
    if (member) await deleteSupabaseImage(member.image_url);
    await supabase.from('committee').delete().eq('id', id);
    fetchMembers();
  };

  const PlusIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;
  const EditIcon = () => <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
  const TrashIcon = () => <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

  return (
    <div className="bg-white p-4 md:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8 border-b border-gray-100 pb-4">
        <div><h3 className="text-xl md:text-2xl font-bold text-gray-800">Committee Members</h3></div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2">
          {showAddForm ? 'Cancel' : <><PlusIcon /> Add Member</>}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddMember} className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="text-sm font-semibold mb-1">Full Name *</label><input name="name" value={newMember.name} onChange={handleAddInputChange} required className="w-full p-2.5 border rounded-lg" /></div>
            <div><label className="text-sm font-semibold mb-1">Designation *</label><input name="designation" value={newMember.designation} onChange={handleAddInputChange} required className="w-full p-2.5 border rounded-lg" /></div>
            <div className="md:col-span-2"><label className="text-sm font-semibold mb-1">About *</label><textarea name="about" value={newMember.about} onChange={handleAddInputChange} required rows="3" className="w-full p-2.5 border rounded-lg"></textarea></div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-1 text-blue-700">Profile Picture (Optional)</label>
              <label className="flex items-center justify-center w-full p-3 border-2 border-dashed border-blue-200 rounded-lg bg-white cursor-pointer hover:bg-blue-50 transition text-sm font-semibold text-blue-600">
                {bannerFile ? bannerFile.name : '+ Click to Add Photo'}
                <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files[0])} className="hidden" />
              </label>
            </div>
          </div>
          <button type="submit" disabled={saving} className="mt-6 w-full text-white font-bold py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700">{saving ? 'Saving...' : 'Save Profile'}</button>
        </form>
      )}

      {loading ? <div className="text-center py-10">Loading...</div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {members.map((member) => (
            <div key={member.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="p-6 flex flex-col items-center text-center flex-1">
                {member.image_url ? (
                  <img src={member.image_url} alt={member.name} className="w-28 h-28 object-cover rounded-full border-4 border-white shadow-md mb-4 bg-slate-100" />
                ) : (
                  <div className="w-28 h-28 rounded-full border-4 border-white shadow-md mb-4 bg-slate-100 flex items-center justify-center">
                    <svg className="w-14 h-14 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  </div>
                )}
                <h4 className="font-bold text-lg mb-1">{member.name}</h4>
                <p className="text-sm text-blue-600 font-semibold">{member.designation}</p>
              </div>
              <div className="flex border-t border-gray-100">
                <button onClick={() => openEditModal(member)} className="flex-1 py-3 text-sm font-semibold text-gray-600 hover:bg-blue-50 flex justify-center items-center"><EditIcon /> Edit</button>
                <div className="w-px bg-gray-100"></div>
                <button onClick={() => handleDeleteMember(member.id)} className="flex-1 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 flex justify-center items-center"><TrashIcon /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingMember && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-fade-in-up">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-slate-900 p-5 flex justify-between items-center text-white shrink-0 border-b-4 border-blue-500">
              <h3 className="font-bold flex items-center gap-2">Update Committee Member</h3>
              <button onClick={() => setEditingMember(null)} className="text-gray-400 hover:text-white transition"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={handleUpdateMember} className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1 bg-gray-50">
              <div className="flex flex-col md:flex-row gap-6 mb-6">
                <div className="w-full md:w-1/3 flex flex-col items-center bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="relative mb-4">
                    <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-slate-200 flex items-center justify-center">
                      {editImageFile ? (
                        <img src={URL.createObjectURL(editImageFile)} alt="New" className="w-full h-full object-cover" />
                      ) : editingMember.image_url && !removeImage ? (
                        <img src={editingMember.image_url} alt="Current" className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-14 h-14 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      )}
                    </div>
                  </div>
                  <label className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 py-1.5 px-3 rounded cursor-pointer transition w-full text-center mb-2">
                    {(editingMember.image_url || editImageFile) && !removeImage ? 'Change Photo' : 'Add Photo'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { setEditImageFile(e.target.files[0]); setRemoveImage(false); }} />
                  </label>
                  {(editingMember.image_url || editImageFile) && !removeImage && (
                    <button type="button" onClick={() => { setRemoveImage(true); setEditImageFile(null); }} className="text-xs bg-red-50 text-red-600 font-bold px-3 py-1.5 rounded hover:bg-red-100 transition w-full text-center">Remove Photo</button>
                  )}
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Full Name *</label>
                    <input name="name" value={editFormData.name} onChange={handleEditInputChange} required className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. Dr. John Doe"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Designation *</label>
                    <input name="designation" value={editFormData.designation} onChange={handleEditInputChange} required className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="e.g. Program Officer"/>
                  </div>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-700 mb-1">About / Bio *</label>
                <textarea name="about" value={editFormData.about} onChange={handleEditInputChange} required rows="4" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="Write a short bio..."></textarea>
              </div>
              <div className="flex gap-3 shrink-0 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setEditingMember(null)} className="flex-1 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition shadow-sm text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-md text-sm">{saving ? 'Saving...' : 'Save Updates'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// SECTION 3: EVENTS MANAGER
// ============================================================================
const EventsManager = ({ setIsDirty }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [viewingEvent, setViewingEvent] = useState(null);
  const [saving, setSaving] = useState(false);

  const [addFormData, setAddFormData] = useState({ title: '', start_date: '', end_date: '' });
  const [bannerFile, setBannerFile] = useState(null);
  
  const [editFormData, setEditFormData] = useState({});
  const [editBannerFile, setEditBannerFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);

  useEffect(() => { setIsDirty(showAddForm || editingEvent !== null); }, [showAddForm, editingEvent, setIsDirty]);
  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase.from('events').select('*').order('start_date', { ascending: false });
      if (error) throw error;
      setEvents(data || []);
    } catch (err) { console.error("Error fetching events:", err); } finally { setLoading(false); }
  };

  const getEventStatus = (start, end) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (today < new Date(start)) return { text: 'Upcoming', color: 'bg-yellow-100 text-yellow-800' };
    else if (today > new Date(end)) return { text: 'Past Event', color: 'bg-gray-100 text-gray-600' };
    else return { text: 'Current', color: 'bg-green-100 text-green-800 animate-pulse' };
  };

  const handleAddInputChange = (e) => setAddFormData({ ...addFormData, [e.target.name]: e.target.value });
  
  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!bannerFile) return alert("Please upload a banner image.");
    setSaving(true);
    try {
      const compressedBanner = await compressImage(bannerFile, 6, 1920); // Max 6MB for events
      const bannerName = `banner-${Date.now()}.${compressedBanner.name.split('.').pop()}`;
      await supabase.storage.from('nss-images').upload(bannerName, compressedBanner);
      const bannerUrl = supabase.storage.from('nss-images').getPublicUrl(bannerName).data.publicUrl;

      const newEvent = { ...addFormData, banner_url: bannerUrl };
      await supabase.from('events').insert([newEvent]);
      alert("Upcoming Event Created!");
      setAddFormData({ title: '', start_date: '', end_date: '' }); setBannerFile(null); setShowAddForm(false);
      fetchEvents();
    } catch (err) { alert("Failed to create event."); } finally { setSaving(false); }
  };

  const openEditModal = (evt) => {
    setEditFormData({ title: evt.title, start_date: evt.start_date, end_date: evt.end_date, description: evt.description || '', teachers_present: evt.teachers_present || '', volunteers_present: evt.volunteers_present || '' });
    setGalleryFiles([]); setEditBannerFile(null); setEditingEvent(evt);
  };

  const handleEditInputChange = (e) => setEditFormData({ ...editFormData, [e.target.name]: e.target.value });

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let updatedBannerUrl = editingEvent.banner_url;
      if (editBannerFile) {
        await deleteSupabaseImage(editingEvent.banner_url);
        const compressedBanner = await compressImage(editBannerFile, 6, 1920); // Max 6MB for events
        const bannerName = `banner-edit-${Date.now()}.${compressedBanner.name.split('.').pop()}`;
        await supabase.storage.from('nss-images').upload(bannerName, compressedBanner);
        updatedBannerUrl = supabase.storage.from('nss-images').getPublicUrl(bannerName).data.publicUrl;
      }

      let updatedGalleryUrls = editingEvent.gallery_urls || [];
      if (galleryFiles.length > 0) {
        if (galleryFiles.length + updatedGalleryUrls.length > 5) return alert("Max 5 gallery images allowed.");
        for (let i = 0; i < galleryFiles.length; i++) {
          const compressedFile = await compressImage(galleryFiles[i], 6, 1920); // Max 6MB for events gallery
          const fileName = `gallery-${Date.now()}-${i}.${compressedFile.name.split('.').pop()}`;
          await supabase.storage.from('nss-images').upload(fileName, compressedFile);
          updatedGalleryUrls.push(supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl);
        }
      }

      const finalUpdates = { ...editFormData, banner_url: updatedBannerUrl, gallery_urls: updatedGalleryUrls };
      await supabase.from('events').update(finalUpdates).eq('id', editingEvent.id);
      alert("Event Updated!");
      setEditingEvent(null); fetchEvents();
    } catch (err) { alert("Failed to update report."); } finally { setSaving(false); }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm("Delete this event completely?")) return;
    const evt = events.find(e => e.id === id);
    if (evt) {
      await deleteSupabaseImage(evt.banner_url);
      if (evt.gallery_urls) {
        for (let url of evt.gallery_urls) await deleteSupabaseImage(url);
      }
    }
    await supabase.from('events').delete().eq('id', id);
    fetchEvents();
  };

  const handleClearGallery = async () => {
    if(!window.confirm("Delete all gallery images for this event?")) return;
    for (let url of editingEvent.gallery_urls || []) await deleteSupabaseImage(url);
    await supabase.from('events').update({ gallery_urls: [] }).eq('id', editingEvent.id);
    setEditingEvent({...editingEvent, gallery_urls: []});
    alert("Gallery cleared!");
  };

  return (
    <div className="bg-white p-4 md:p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-100 relative">
      <div className="flex flex-col sm:flex-row justify-between mb-8 border-b pb-4">
        <h3 className="text-2xl font-bold text-gray-800">Manage Events</h3>
        <button onClick={() => setShowAddForm(!showAddForm)} className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-semibold">
          {showAddForm ? 'Cancel Creation' : 'Create New Event'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddEvent} className="bg-green-50 p-6 rounded-2xl mb-8">
          <div className="grid grid-cols-2 gap-5 mb-6">
            <div className="col-span-2"><input name="title" value={addFormData.title} onChange={handleAddInputChange} required className="w-full p-2.5 border rounded-lg" placeholder="Event Title" /></div>
            <input type="date" name="start_date" value={addFormData.start_date} onChange={handleAddInputChange} required className="w-full p-2.5 border rounded-lg" />
            <input type="date" name="end_date" value={addFormData.end_date} onChange={handleAddInputChange} required className="w-full p-2.5 border rounded-lg" />
            <div className="col-span-2">
              <label className="block text-xs font-bold text-green-700 mb-1">Banner Image *</label>
              <label className="flex items-center justify-center w-full p-3 border-2 border-dashed border-green-200 rounded-lg bg-white cursor-pointer hover:bg-green-50 transition text-sm font-semibold text-green-600">
                {bannerFile ? bannerFile.name : '+ Click to Add Banner Image'}
                <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files[0])} required className="hidden" />
              </label>
            </div>
          </div>
          <button type="submit" disabled={saving} className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl">{saving ? 'Creating...' : 'Create Event'}</button>
        </form>
      )}

      {loading ? <div className="text-center py-10">Loading...</div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {events.map(evt => {
            const status = getEventStatus(evt.start_date, evt.end_date);
            return (
              <div key={evt.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col relative">
                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${status.color}`}>{status.text}</div>
                <img src={evt.banner_url} alt="Banner" className="h-48 w-full object-cover cursor-pointer" onClick={() => setViewingEvent(evt)} />
                <div className="p-5 flex flex-col flex-1">
                  <h4 className="font-bold text-lg mb-2">{evt.title}</h4>
                  <p className="text-xs text-gray-500 font-semibold mb-4">{evt.start_date} to {evt.end_date}</p>
                  <div className="mt-auto flex gap-2 w-full pt-4 border-t">
                    <button onClick={() => openEditModal(evt)} className="flex-1 bg-blue-50 text-blue-700 font-bold py-2 rounded-lg">Edit / Update</button>
                    <button onClick={() => handleDeleteEvent(evt.id)} className="flex-1 bg-red-50 text-red-600 font-bold py-2 rounded-lg">Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col overflow-hidden">
            <div className="bg-slate-900 p-5 flex justify-between items-center text-white"><h3 className="font-bold">Update Event</h3><button onClick={() => setEditingEvent(null)}>X</button></div>
            <form onSubmit={handleUpdateEvent} className="p-6 overflow-y-auto">
              
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-700 mb-1">Event Title</label>
                <input name="title" value={editFormData.title} onChange={handleEditInputChange} required className="w-full p-2.5 border rounded-lg" placeholder="Event Title" />
              </div>

              <div className="mb-6 p-4 border border-blue-200 bg-blue-50 rounded-xl">
                <label className="block text-xs font-bold text-blue-800 mb-2">{(editingEvent.banner_url || editBannerFile) ? 'Change Banner Image' : 'Add Banner Image'} (Optional)</label>
                <div className="mb-3">
                  {editBannerFile ? (
                    <img src={URL.createObjectURL(editBannerFile)} alt="New Banner" className="h-32 w-full object-contain bg-slate-100 rounded-lg shadow-sm border border-blue-200" />
                  ) : editingEvent.banner_url ? (
                    <img src={editingEvent.banner_url} alt="Current Banner" className="h-32 w-full object-contain bg-slate-100 rounded-lg shadow-sm border border-blue-200" />
                  ) : null}
                </div>
                <label className="flex items-center justify-center w-full p-2.5 border-2 border-dashed border-blue-200 rounded-lg bg-white cursor-pointer hover:bg-blue-50 transition text-sm font-semibold text-blue-600">
                  {editBannerFile ? editBannerFile.name : '+ Click to Upload New Banner'}
                  <input type="file" accept="image/*" onChange={(e) => setEditBannerFile(e.target.files[0])} className="hidden"/>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div><label className="block text-xs font-bold text-gray-700 mb-1">Start Date</label><input type="date" name="start_date" value={editFormData.start_date} onChange={handleEditInputChange} required className="w-full p-2.5 border rounded-lg" /></div>
                <div><label className="block text-xs font-bold text-gray-700 mb-1">End Date</label><input type="date" name="end_date" value={editFormData.end_date} onChange={handleEditInputChange} required className="w-full p-2.5 border rounded-lg" /></div>
              </div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Event Description</label>
              <textarea name="description" value={editFormData.description} onChange={handleEditInputChange} rows="4" className="w-full p-3 border rounded-lg mb-4" placeholder="Event Report / Details..."></textarea>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div><label className="block text-xs font-bold text-gray-700 mb-1">Teachers Present</label><textarea name="teachers_present" value={editFormData.teachers_present} onChange={handleEditInputChange} rows="2" className="w-full p-2.5 border rounded-lg" placeholder="e.g. Dr. A. Smith"></textarea></div>
                <div><label className="block text-xs font-bold text-gray-700 mb-1">Volunteers Present</label><textarea name="volunteers_present" value={editFormData.volunteers_present} onChange={handleEditInputChange} rows="2" className="w-full p-2.5 border rounded-lg" placeholder="e.g. John, Jane"></textarea></div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-semibold">Add Gallery Images ({editingEvent.gallery_urls?.length || 0}/5)</label>
                  {(editingEvent.gallery_urls?.length > 0) && (
                    <button type="button" onClick={handleClearGallery} className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded font-bold">Clear All Images</button>
                  )}
                </div>
                {((editingEvent.gallery_urls && editingEvent.gallery_urls.length > 0) || galleryFiles.length > 0) && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
                    {editingEvent.gallery_urls?.map((url, i) => (
                      <img key={`old-${i}`} src={url} alt="Gallery" className="w-full h-16 object-cover rounded border shadow-sm" />
                    ))}
                    {galleryFiles.map((file, i) => (
                      <img key={`new-${i}`} src={URL.createObjectURL(file)} alt="New Gallery" className="w-full h-16 object-cover rounded border-2 border-green-400 shadow-sm" />
                    ))}
                  </div>
                )}
                <label className="flex items-center justify-center w-full p-2.5 border-2 border-dashed border-gray-300 rounded-lg bg-white cursor-pointer hover:bg-gray-50 transition text-sm font-semibold text-gray-600 mt-2">
                  {galleryFiles.length > 0 ? `${galleryFiles.length} files selected` : '+ Click to Add Images'}
                  <input type="file" accept="image/*" multiple onChange={(e) => setGalleryFiles(Array.from(e.target.files))} className="hidden" />
                </label>
              </div>

              <button type="submit" disabled={saving} className="mt-8 w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl">{saving ? 'Saving...' : 'Save Updates'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// SECTION 4: SITE SETTINGS MANAGER
// ============================================================================
const SettingsManager = ({ isDirty, setIsDirty }) => { // Note: isDirty is now passed down
  const [siteData, setSiteData] = useState({ hero_title: '', hero_subtitle: '', about_heading: '', about_text: '', about_image_url: '', hero_slider_urls: [], contact_email: '', contact_phone: '', contact_whatsapp: '', social_facebook: '', social_instagram: '', social_youtube: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [aboutSlots, setAboutSlots] = useState([]);
  const [sliderSlots, setSliderSlots] = useState([]);

  // Icons for this component
  const Icons = {
    Hero: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>,
    About: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    Contact: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>,
    Plus: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>,
    Change: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>,
    Remove: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>,
    Publish: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>,
    Email: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    Phone: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>,
    Facebook: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" /></svg>,
    Instagram: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>,
    Youtube: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.42a2.78 2.78 0 0 0-1.94 2C1 8.13 1 12 1 12s0 3.87.46 5.58a2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.42a2.78 2.78 0 0 0 1.94-2C23 15.87 23 12 23 12s0-3.87-.46-5.58z" /><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" /></svg>,
  };

  const handleChange = (e) => { setIsDirty(true); setSiteData({ ...siteData, [e.target.name]: e.target.value }); };

  const handleAboutSlotChange = (index, file) => {
    if (!file) return; setIsDirty(true);
    const newSlotData = { isNew: true, file: file, preview: URL.createObjectURL(file) };
    const updatedSlots = [...aboutSlots]; updatedSlots[index] = newSlotData; setAboutSlots(updatedSlots.filter(Boolean));
  };

  const handleAboutSlotRemove = (index) => {
    setIsDirty(true);
    const slotToRemove = aboutSlots[index];
    if (slotToRemove && slotToRemove.isNew) URL.revokeObjectURL(slotToRemove.preview);
    const updatedSlots = aboutSlots.filter((_, i) => i !== index);
    setAboutSlots(updatedSlots);
  };

  const handleSlotChange = (index, file) => {
    if (!file) return;
    setIsDirty(true);
    const newSlotData = { isNew: true, file: file, preview: URL.createObjectURL(file) };
    const updatedSlots = [...sliderSlots]; updatedSlots[index] = newSlotData; setSliderSlots(updatedSlots.filter(Boolean));
  };

  const handleSlotRemove = (index) => {
    setIsDirty(true);
    const slotToRemove = sliderSlots[index];
    if (slotToRemove.isNew) URL.revokeObjectURL(slotToRemove.preview);
    const updatedSlots = sliderSlots.filter((_, i) => i !== index);
    setSliderSlots(updatedSlots);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await supabase.from('site_content').select('*').limit(1).single();
        if (error && error.code !== 'PGRST116') throw error;
        if (data) {
          setSiteData(data);
          setSliderSlots((data.hero_slider_urls || []).map(url => ({ isNew: false, file: null, preview: url })));
          setAboutSlots((data.about_image_url ? data.about_image_url.split(',').filter(Boolean) : []).map(url => ({ isNew: false, file: null, preview: url })));
        }
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const originalAboutUrls = siteData.about_image_url ? siteData.about_image_url.split(',').filter(Boolean) : [];
      const keptAboutUrls = aboutSlots.filter(s => !s.isNew).map(s => s.preview);
      const aboutUrlsToDelete = originalAboutUrls.filter(url => !keptAboutUrls.includes(url));
      for (let url of aboutUrlsToDelete) await deleteSupabaseImage(url);

      let finalAboutUrls = [];
      for (let slot of aboutSlots) {
        if (slot.isNew && slot.file) {
          const compressedFile = await compressImage(slot.file, 6, 1920); // Max 6MB for about section
          const fileName = `about-${Date.now()}-${Math.floor(Math.random()*1000)}.${compressedFile.name.split('.').pop()}`;
          await supabase.storage.from('nss-images').upload(fileName, compressedFile);
          finalAboutUrls.push(supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl);
        } else { finalAboutUrls.push(slot.preview); }
      }
      const updatedAboutImageUrl = finalAboutUrls.join(',');

      const originalUrls = siteData.hero_slider_urls || [];
      const keptUrls = sliderSlots.filter(s => !s.isNew).map(s => s.preview);
      const urlsToDelete = originalUrls.filter(url => !keptUrls.includes(url));
      
      for (let url of urlsToDelete) await deleteSupabaseImage(url);

      let finalSliderUrls = [];
      for (let slot of sliderSlots) {
        if (slot.isNew && slot.file) {
          const compressedSlotFile = await compressImage(slot.file, 6, 1920); // Max 6MB for hero slider
          const fileName = `slider-${Date.now()}-${Math.floor(Math.random()*1000)}.${compressedSlotFile.name.split('.').pop()}`;
          await supabase.storage.from('nss-images').upload(fileName, compressedSlotFile);
          finalSliderUrls.push(supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl);
        } else { finalSliderUrls.push(slot.preview); }
      }

      const finalData = { ...siteData, about_image_url: updatedAboutImageUrl, hero_slider_urls: finalSliderUrls };
      if (siteData.id) await supabase.from('site_content').update(finalData).eq('id', siteData.id);
      else await supabase.from('site_content').insert([finalData]);

      alert("Settings Updated!"); setIsDirty(false); setSiteData(finalData);
      setSliderSlots(finalSliderUrls.map(url => ({ isNew: false, file: null, preview: url })));
      setAboutSlots(finalAboutUrls.map(url => ({ isNew: false, file: null, preview: url })));
    } catch (err) { alert("Failed to update."); } finally { setSaving(false); }
  };

  // Reusable Image Slot Component
  const ImageSlot = ({ slot, onRemove, onChange, emptyText = "Add Image" }) => (
    <div className="relative group rounded-xl overflow-hidden border-2 border-dashed border-gray-300 aspect-video bg-gray-50">
      {slot ? (
        <>
          <img src={slot.preview} className="w-full h-full object-cover" alt="Preview" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
            <label className="p-2 rounded-full bg-white/20 text-white hover:bg-white/40 cursor-pointer backdrop-blur-sm" title="Change Image">
              <Icons.Change />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onChange(e.target.files[0])} />
            </label>
            <button type="button" onClick={onRemove} className="p-2 rounded-full bg-red-500/80 text-white hover:bg-red-600 backdrop-blur-sm" title="Remove Image">
              <Icons.Remove />
            </button>
          </div>
        </>
      ) : (
        <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 text-gray-400 transition-colors group">
          <Icons.Plus />
          <span className="text-xs font-semibold mt-1 group-hover:text-blue-600">{emptyText}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => onChange(e.target.files[0])} />
        </label>
      )}
    </div>
  );

  if (loading) return <div className="text-center py-10 text-gray-500 font-bold animate-pulse">Loading settings...</div>;

  return (
    <form onSubmit={handleUpdate}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
          {/* Hero Section Card */}
          <div className="bg-purple-50/60 p-6 rounded-2xl shadow-sm border border-purple-100">
            <h4 className="font-bold text-lg text-purple-900 mb-4 flex items-center gap-2"><Icons.Hero /> Hero Section</h4>
            <div className="space-y-4">
              <textarea name="hero_title" value={siteData.hero_title || ''} onChange={handleChange} rows="2" className="w-full p-2.5 border rounded-lg" placeholder="Hero Title (supports line breaks)"></textarea>
              <input name="hero_subtitle" value={siteData.hero_subtitle || ''} onChange={handleChange} className="w-full p-2.5 border rounded-lg" placeholder="Hero Subtitle" />
              <div>
                <label className="block text-sm font-semibold text-purple-800 mb-2">Slideshow Images (Max 5)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {[...Array(5)].map((_, index) => (
                    <ImageSlot key={index} slot={sliderSlots[index]} onRemove={() => handleSlotRemove(index)} onChange={(file) => handleSlotChange(index, file)} emptyText="Add Slide" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* About Section Card */}
          <div className="bg-blue-50/60 p-6 rounded-2xl shadow-sm border border-blue-100">
            <h4 className="font-bold text-lg text-blue-900 mb-4 flex items-center gap-2"><Icons.About /> About Section</h4>
            <div className="space-y-4">
              <input name="about_heading" value={siteData.about_heading || ''} onChange={handleChange} className="w-full p-2.5 border rounded-lg" placeholder="About Heading" />
              <textarea name="about_text" value={siteData.about_text || ''} onChange={handleChange} rows="4" className="w-full p-2.5 border rounded-lg" placeholder="About Text"></textarea>
              <div>
                <label className="block text-sm font-semibold text-blue-800 mb-2">About Images (Max 3)</label>
                <div className="grid grid-cols-3 gap-3">
                  {[...Array(3)].map((_, index) => (
                    <ImageSlot key={index} slot={aboutSlots[index]} onRemove={() => handleAboutSlotRemove(index)} onChange={(file) => handleAboutSlotChange(index, file)} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Contact & Socials Card */}
          <div className="bg-indigo-50/60 p-6 rounded-2xl shadow-sm border border-indigo-100">
            <h4 className="font-bold text-lg text-indigo-900 mb-4 flex items-center gap-2"><Icons.Contact /> Contact & Socials</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: 'contact_email', placeholder: 'nss@example.com', icon: <Icons.Email /> },
                { name: 'contact_phone', placeholder: '+91 9876543210', icon: <Icons.Phone /> },
                { name: 'contact_whatsapp', placeholder: '+91 9876543210', icon: <Icons.Phone /> },
                { name: 'social_facebook', placeholder: 'https://facebook.com/...', icon: <Icons.Facebook /> },
                { name: 'social_instagram', placeholder: 'https://instagram.com/...', icon: <Icons.Instagram /> },
                { name: 'social_youtube', placeholder: 'https://youtube.com/...', icon: <Icons.Youtube /> },
              ].map(field => (
                <div key={field.name} className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">{field.icon}</div>
                  <input
                    name={field.name}
                    value={siteData[field.name] || ''}
                    onChange={handleChange}
                    className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    placeholder={field.placeholder}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Publish Card */}
        <div className="lg:col-span-1 lg:sticky lg:top-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h4 className="font-bold text-gray-800 mb-2">Publish</h4>
            <p className="text-sm text-gray-500 mb-6">
              {isDirty ? "You have unsaved changes. Click the button below to make them live." : "No changes to publish. Edit a field to enable publishing."}
            </p>
            <button
              type="submit"
              disabled={!isDirty || saving}
              className={`w-full text-white font-bold py-3.5 rounded-xl transition duration-300 shadow-lg text-base flex items-center justify-center gap-2 ${
                !isDirty || saving
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:shadow-xl transform hover:-translate-y-0.5'
              }`}
            >
              <Icons.Publish />
              {saving ? 'Publishing...' : 'Publish Changes'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

// ============================================================================
// ICONS & MAIN DASHBOARD
// ============================================================================
const SidebarIcons = {
  Volunteers: () => <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
  Events: () => <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  Committee: () => <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
  Settings: () => <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  Logout: () => <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  Public: () => <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  Menu: () => <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>,
  Close: () => <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
};

const CustomScrollbarStyles = () => (
  <style>{`
    .sidebar-scroll::-webkit-scrollbar { width: 5px; } .sidebar-scroll::-webkit-scrollbar-track { background: transparent; } .sidebar-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
    .main-scroll::-webkit-scrollbar { width: 8px; } .main-scroll::-webkit-scrollbar-track { background: #f8fafc; } .main-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } } .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
  `}</style>
);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('volunteers');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  const activeTabRef = useRef(activeTab); useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);
  const isDirtyRef = useRef(isDirty); useEffect(() => { isDirtyRef.current = isDirty; }, [isDirty]);

  useEffect(() => {
    // Securely fetch admin user directly from Supabase session
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        const { data: adminData } = await supabase
          .from('admins')
          .select('email')
          .eq('email', user.email)
          .single();
          
        if (adminData) setAdminUser(user);
      }
    });

    window.history.pushState({ adminTrap: true }, '');
    const handlePopState = (e) => {
      window.history.pushState({ adminTrap: true }, '');
      if (isDirtyRef.current) setShowWarningModal(true);
      else if (activeTabRef.current !== 'volunteers') setActiveTab('volunteers');
      else setShowExitConfirm(true);
    };
    window.addEventListener('popstate', handlePopState);
    const handleBeforeUnload = (e) => { if (isDirtyRef.current) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => { window.removeEventListener('popstate', handlePopState); window.removeEventListener('beforeunload', handleBeforeUnload); };
  }, []);

  const handleConfirmAppExit = () => { setShowExitConfirm(false); window.location.replace('https://www.google.com'); };
  const handleDiscardWarning = () => { setShowWarningModal(false); setIsDirty(false); if (activeTabRef.current !== 'volunteers') setActiveTab('volunteers'); else setShowExitConfirm(true); };
  
  const handleTabChange = (tabId) => {
    if (isDirty && !window.confirm("You have unsaved changes. Discard them?")) return;
    setIsDirty(false); setActiveTab(tabId); setIsMobileMenuOpen(false);
  };
  const handleLogout = () => {
    if (isDirty && !window.confirm("Discard changes and logout?")) return;
    sessionStorage.removeItem('allow_public');
    supabase.auth.signOut().then(() => {
      window.location.href = '/';
    });
  };
  const handleGoToPublicSite = () => {
    if (isDirty && !window.confirm("Discard changes and leave?")) return;
    sessionStorage.setItem('allow_public', 'true'); window.location.href = '/'; 
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-gray-50 font-sans relative">
      <CustomScrollbarStyles />
      {isMobileMenuOpen && <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />}

      {showExitConfirm && (
        <div className="fixed inset-0 bg-slate-900/80 z-[150] flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center border-t-4 border-blue-600">
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">Exit Admin Panel?</h3>
            <div className="flex gap-3 mt-6"><button onClick={() => setShowExitConfirm(false)} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl">Cancel</button><button onClick={handleConfirmAppExit} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl">Exit App</button></div>
          </div>
        </div>
      )}

      {showWarningModal && (
        <div className="fixed inset-0 bg-slate-900/80 z-[150] flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center border-t-4 border-red-500">
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">Unsaved Changes</h3>
            <div className="flex gap-3 mt-6"><button onClick={() => setShowWarningModal(false)} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl">Cancel</button><button onClick={handleDiscardWarning} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl">Discard</button></div>
          </div>
        </div>
      )}

      <aside className={`absolute md:relative inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-300 md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-800"><h2 className="text-2xl font-bold text-blue-500">NSS Admin</h2></div>
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto sidebar-scroll">
          <button onClick={() => handleTabChange('volunteers')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold ${activeTab === 'volunteers' ? 'bg-blue-600' : 'text-slate-400 hover:bg-slate-800'}`}><SidebarIcons.Volunteers /> Volunteers</button>
          <button onClick={() => handleTabChange('events')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold ${activeTab === 'events' ? 'bg-blue-600' : 'text-slate-400 hover:bg-slate-800'}`}><SidebarIcons.Events /> Events</button>
          <button onClick={() => handleTabChange('committee')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold ${activeTab === 'committee' ? 'bg-blue-600' : 'text-slate-400 hover:bg-slate-800'}`}><SidebarIcons.Committee /> Committee</button>
          <button onClick={() => handleTabChange('settings')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold ${activeTab === 'settings' ? 'bg-blue-600' : 'text-slate-400 hover:bg-slate-800'}`}><SidebarIcons.Settings /> Site Settings</button>
        </nav>
        <div className="p-4 border-t border-slate-800">
          {adminUser && (
            <div className="flex items-center gap-3 mb-4 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700 shadow-inner">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-bold text-white truncate">Administrator</p>
                <p className="text-xs text-slate-400 truncate" title={adminUser.email}>{adminUser.email}</p>
              </div>
            </div>
          )}
          <div className="space-y-2.5">
            <button onClick={handleGoToPublicSite} className="w-full flex justify-center items-center gap-2 text-blue-400 font-bold py-2.5 bg-blue-900/30 hover:bg-blue-900/50 transition rounded-xl text-sm"><SidebarIcons.Public /> Return to Site</button>
            <button onClick={handleLogout} className="w-full flex justify-center items-center gap-2 text-red-400 font-bold py-2.5 bg-red-900/20 hover:bg-red-900/40 transition rounded-xl text-sm"><SidebarIcons.Logout /> Logout</button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-100">
        <header className="bg-white shadow-sm p-4 md:px-8 flex items-center gap-4"><button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden"><SidebarIcons.Menu /></button><h1 className="text-2xl font-bold text-gray-800 capitalize">{activeTab}</h1></header>
        <div className="flex-1 overflow-y-auto main-scroll p-4 md:p-6 lg:p-8"><div className="max-w-7xl mx-auto">
          {activeTab === 'volunteers' && <VolunteersManager setIsDirty={setIsDirty} />}
          {activeTab === 'events' && <EventsManager setIsDirty={setIsDirty} />}
          {activeTab === 'committee' && <CommitteeManager setIsDirty={setIsDirty} />}
          {activeTab === 'settings' && <SettingsManager isDirty={isDirty} setIsDirty={setIsDirty} />}
        </div></div>
      </main>
    </div>
  );
}