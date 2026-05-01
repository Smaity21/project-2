/**
 * Volunteer Profile Component (Redesigned)
 * Purpose: Allows users to view and update their profile.
 * UI: Matches the exact layout and UX of the Registration form for consistency.
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export const compressImage = (file, maxSizeMB = 2, maxWidth = 800) => {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) { resolve(file); return; }
    const reader = new FileReader(); reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image(); img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width; let height = img.height;
        if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        const maxSizeBytes = maxSizeMB * 1024 * 1024; let quality = 0.9;
        const attemptCompress = () => {
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, width, height); ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => {
            if (!blob) { resolve(file); return; }
            if (blob.size > maxSizeBytes && quality > 0.1) { quality -= 0.1; attemptCompress(); } 
            else {
              const newFileName = file.name.replace(/\.[^/.]+$/, ".jpg");
              resolve(new File([blob], newFileName, { type: 'image/jpeg', lastModified: Date.now() }));
            }
          }, 'image/jpeg', quality);
        };
        attemptCompress();
      }; img.onerror = () => resolve(file);
    }; reader.onerror = () => resolve(file);
  });
};

export const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function VolunteerProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [removePhoto, setRemovePhoto] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    id: null,
    full_name: '',
    email: '',
    phone: '',
    whatsapp: '',
    dob: '',
    gender: '',
    blood_group: '',
    current_address: '',
    department: '',
    semester: '',
    roll_no: '',
    bio: '',
    photo_url: ''
  });

  const [photoFile, setPhotoFile] = useState(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        alert("Please login to view your profile.");
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Profile not found for the logged-in user.");
      setFormData(data);
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setPhotoFile(e.target.files[0]);
    setRemovePhoto(false);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Securely get the logged-in user's ID directly from Supabase
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Unauthorized action. Please login again.");

      let uploadedPhotoUrl = formData.photo_url;

      if (removePhoto && uploadedPhotoUrl) {
        // Delete old photo from Supabase
        const oldFileName = uploadedPhotoUrl.split('/').pop();
        await supabase.storage.from('nss-images').remove([oldFileName]);
        uploadedPhotoUrl = null;
      } else if (photoFile) {
        setUploadingImage(true);
        if (uploadedPhotoUrl) {
          const oldFileName = uploadedPhotoUrl.split('/').pop();
          await supabase.storage.from('nss-images').remove([oldFileName]);
        }
        const compressedFile = await compressImage(photoFile, 2, 800);
        const fileExt = compressedFile.name.split('.').pop();
        const fileName = `volunteer-update-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage.from('nss-images').upload(fileName, compressedFile);
        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('nss-images').getPublicUrl(fileName);
        uploadedPhotoUrl = data.publicUrl;
        setUploadingImage(false);
      }

      const updates = {
        full_name: formData.full_name,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        dob: formData.dob,
        gender: formData.gender,
        blood_group: formData.blood_group,
        current_address: formData.current_address,
        department: formData.department,
        semester: formData.semester,
        roll_no: formData.roll_no,
        bio: formData.bio,
        photo_url: uploadedPhotoUrl
      };

      // ALWAYS use the authenticated user's ID, NEVER trust formData.id from the frontend
      const { error } = await supabase.from('registrations').update(updates).eq('id', user.id);
      if (error) throw error;

      alert("Profile updated successfully!");
      navigate('/'); 

    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update profile.");
      setUploadingImage(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-white bg-[#0f0f0f] antialiased">Loading your profile...</div>;
  }

  return (
    <div className="relative min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      
      {/* Background matching the home page for a consistent frosted glass effect */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070" alt="Background" className="absolute inset-0 w-full h-full object-cover" />
        {/* Backdrop overlay identical to Login/Register modals */}
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Top Navigation Bar with Back Button */}
      <div className="relative z-10 max-w-4xl mx-auto mb-6 flex justify-start">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-gray-200 hover:text-white font-medium bg-white/10 hover:bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-full transition-colors duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Home
        </Link>
      </div>

      <div className="relative z-10 max-w-4xl w-full mx-auto bg-gradient-to-br from-sky-50 to-blue-50 shadow-2xl rounded-3xl p-6 sm:p-10 border border-blue-100 animate-fade-in-up">
        
        {/* Header Section */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight mb-2">My Profile</h2>
          <p className="text-slate-500 text-[15px] font-medium">Manage and update your NSS volunteer details</p>
        </div>

        {/* Update Form (Matching Registration Layout) */}
        <form onSubmit={handleUpdateProfile} className="space-y-8">
          
          {/* Section 1: Personal Information */}
          <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-blue-100 shadow-sm">
            <h3 className="text-xl font-semibold text-blue-900 mb-6 tracking-tight">Personal Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Full Name *</label>
                <input name="full_name" type="text" value={formData.full_name} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" />
              </div>
              
              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Email Address (Read Only)</label>
                <input name="email" type="email" value={formData.email} disabled className="w-full p-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-400 cursor-not-allowed outline-none shadow-sm text-[15px]" />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Date of Birth *</label>
                <input name="dob" type="date" value={formData.dob} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 shadow-sm text-[15px]" />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Phone Number *</label>
                <input name="phone" type="tel" value={formData.phone} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">WhatsApp Number</label>
                <input name="whatsapp" type="tel" value={formData.whatsapp || ''} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Gender *</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 shadow-sm text-[15px]">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Blood Group *</label>
                  <select name="blood_group" value={formData.blood_group} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 shadow-sm text-[15px]">
                    <option value="A+">A+</option><option value="A-">A-</option>
                    <option value="B+">B+</option><option value="B-">B-</option>
                    <option value="O+">O+</option><option value="O-">O-</option>
                    <option value="AB+">AB+</option><option value="AB-">AB-</option>
                  </select>
                </div>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Current Address *</label>
                <textarea name="current_address" rows="2" value={formData.current_address || ''} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]"></textarea>
              </div>
            </div>
          </div>

          {/* Section 2: Academic Information */}
          <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-blue-100 shadow-sm">
            <h3 className="text-xl font-semibold text-blue-900 mb-6 tracking-tight">Academic Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Department *</label>
                <input name="department" type="text" value={formData.department} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" />
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Semester *</label>
                <select name="semester" value={formData.semester} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 shadow-sm text-[15px]">
                  <option value="1st">1st Sem</option><option value="2nd">2nd Sem</option>
                  <option value="3rd">3rd Sem</option><option value="4th">4th Sem</option>
                  <option value="5th">5th Sem</option><option value="6th">6th Sem</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Roll Number *</label>
                <input name="roll_no" type="text" value={formData.roll_no} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]" />
              </div>
            </div>
          </div>

          {/* Section 3: Profile Configuration */}
          <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-blue-100 shadow-sm">
            <h3 className="text-xl font-semibold text-blue-900 mb-6 tracking-tight">Profile Photo & Bio</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              
              <div className="flex flex-col items-center justify-center">
                <div className="relative mb-3">
                  {photoFile ? (
                    <img src={URL.createObjectURL(photoFile)} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md" />
                  ) : formData.photo_url && !removePhoto ? (
                    <img src={formData.photo_url} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md" />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-extrabold text-4xl tracking-widest border-4 border-white shadow-md">
                      {getInitials(formData.full_name)}
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <label className="text-[13px] font-semibold text-blue-700 bg-blue-100 hover:bg-blue-200 py-2 px-4 rounded-xl cursor-pointer transition shadow-sm">
                    {(formData.photo_url || photoFile) && !removePhoto ? 'Change Photo' : 'Add Photo'}
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                  {(formData.photo_url || photoFile) && !removePhoto && (
                    <button type="button" onClick={() => { setRemovePhoto(true); setPhotoFile(null); }} className="text-[13px] font-semibold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 py-2 px-4 rounded-xl transition">
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-2 text-[12px] uppercase tracking-wider ml-1">Bio (Motivation) *</label>
                <textarea name="bio" rows="5" value={formData.bio || ''} onChange={handleChange} required className="w-full p-4 bg-slate-50 border border-blue-200 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 text-slate-800 placeholder-slate-400 shadow-sm text-[15px]"></textarea>
              </div>

            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={saving || uploadingImage}
              className={`w-full font-semibold py-4 rounded-2xl transition-all duration-300 text-[17px] mt-2 shadow-lg ${saving || uploadingImage ? 'bg-blue-400 text-white cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98]'}`}
            >
              {saving || uploadingImage ? 'Updating Profile...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}