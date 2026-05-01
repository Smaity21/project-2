/**
 * Main Home Page Component
 * Purpose: Advanced display with Professional SVG Icons, flawless swipe logic,
 * safe data fetching, and an academic-style premium color palette.
 */
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Login from "./Login";
import Register from "./Register";

// ============================================================================
// PROFESSIONAL SVG ICONS LIBRARY
// Purpose: Clean, premium SVG vectors replacing all emojis.
// ============================================================================
const Icons = {
  Calendar: ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  ),
  ArrowRight: ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  ),
  Document: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  ),
  Users: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  ),
  AcademicCap: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
    </svg>
  ),
  Photo: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
  ),
  ChevronDown: ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  ),
  ChevronUp: ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  ),
  Mail: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  ),
  Phone: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.273-3.973-6.869-6.869l1.293-.97c.362-.271.527-.733.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
    </svg>
  ),
  Whatsapp: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Facebook: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
  ),
  Instagram: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path strokeLinecap="round" strokeLinejoin="round" d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  ),
  Youtube: ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.42a2.78 2.78 0 00-1.94 2C1 8.13 1 12 1 12s0 3.87.46 5.58a2.78 2.78 0 001.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.42a2.78 2.78 0 001.94-2C23 15.87 23 12 23 12s0-3.87-.46-5.58z" /><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
    </svg>
  ),
};

// ============================================================================
// UTILITIES & USER AVATAR COMPONENT
// ============================================================================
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

const UserAvatar = ({ user, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-slate-800 text-white font-bold border-2 border-transparent hover:border-blue-400 shadow-md overflow-hidden transition duration-200 focus:outline-none"
      title={user?.full_name}
    >
      {user?.photo_url ? (
        <img
          src={user.photo_url}
          alt="Profile"
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-sm tracking-widest">
          {getInitials(user?.full_name)}
        </span>
      )}
    </button>
  );
};

// ============================================================================
// SECTION 2: MAIN NAVBAR COMPONENT
// ============================================================================

const Navbar = ({ onOpenLogin }) => {
  // State Management
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeSection, setActiveSection] = useState('home');

  // Modal States
  const [showMobileProfile, setShowMobileProfile] = useState(false);
  const [showDesktopProfile, setShowDesktopProfile] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showAdminWarning, setShowAdminWarning] = useState(false);

  // Edit Profile States
  const [editFormData, setEditFormData] = useState({});
  const [editImageFile, setEditImageFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [removeImage, setRemoveImage] = useState(false);

  // 1. User Session & Background Sync
  useEffect(() => {
    const checkSession = () => {
      const sessionUser = localStorage.getItem('nss_user');
      if (sessionUser) {
        const parsedUser = JSON.parse(sessionUser);
        setCurrentUser(parsedUser); 
        fetchFreshData(parsedUser);
      } else {
        setCurrentUser(null);
      }
    };

    const fetchFreshData = async (parsedUser) => {
      try {
        const { data, error } = await supabase
          .from('registrations')
          .select('*')
          .eq('id', parsedUser.id)
          .single();
          
        if (data && !error) {
          setCurrentUser(data); 
          localStorage.setItem('nss_user', JSON.stringify(data)); 
        }
      } catch (err) {
        console.error("Background sync error:", err);
      }
    };
    
    checkSession();
    // Listen for custom login event
    window.addEventListener('nss_user_logged_in', checkSession);
    return () => window.removeEventListener('nss_user_logged_in', checkSession);
  }, []); 

  // 2. Modal Body Scroll Lock Logic (Safe Implementation)
  useEffect(() => {
    const isAnyModalOpen = isMobileMenuOpen || showMobileProfile || isEditingProfile || showDesktopProfile || showAdminWarning;
    if (isAnyModalOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.paddingRight = '0px';
      document.body.style.overflow = 'unset';
    }
    return () => { 
      document.body.style.paddingRight = '0px';
      document.body.style.overflow = 'unset'; 
    };
  }, [isMobileMenuOpen, showMobileProfile, isEditingProfile, showDesktopProfile, showAdminWarning]);

  // Navigation & Actions Handlers
  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  
  const closeAllMenus = () => {
    setIsMobileMenuOpen(false);
    setShowMobileProfile(false);
    setShowDesktopProfile(false);
  };

  const handleNavClick = (section) => {
    setActiveSection(section);
    closeAllMenus();
  };

  const handleLogout = () => {
    localStorage.removeItem('nss_user');
    setCurrentUser(null);
    closeAllMenus();
    window.dispatchEvent(new Event('nss_user_logged_out'));
  };

  // Admin Access (6-Second Press Logic)
  let adminPressTimer;
  const handlePressStart = () => {
    adminPressTimer = setTimeout(() => {
      setShowAdminWarning(true);
    }, 6000);
  };
  const handlePressEnd = () => {
    clearTimeout(adminPressTimer);
  };

  const confirmAdminAccess = () => {
    setShowAdminWarning(false);
    sessionStorage.removeItem('allow_public');
    if (localStorage.getItem('nss_admin')) {
      window.location.href = '/admin'; 
    } else {
      window.location.href = '/admin-login';
    }
  };

  // Edit Profile Logic
  const openEditModal = () => {
    closeAllMenus();
    setEditFormData({
      full_name: currentUser.full_name || '',
      phone: currentUser.phone || '',
      whatsapp: currentUser.whatsapp || '',
      department: currentUser.department || '',
      semester: currentUser.semester || '',
      roll_no: currentUser.roll_no || '',
      blood_group: currentUser.blood_group || '',
      dob: currentUser.dob || '',
      bio: currentUser.bio || '',
      current_address: currentUser.current_address || ''
    });
    setEditImageFile(null);
    setRemoveImage(false);
    setIsEditingProfile(true);
  };

  const handleEditInputChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handlePhoneInput = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
    setEditFormData({ ...editFormData, [e.target.name]: val });
  };

  const submitProfileUpdate = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      let updatedPhotoUrl = currentUser.photo_url;
      
      if (removeImage && updatedPhotoUrl) {
        const oldFileName = updatedPhotoUrl.split('/').pop();
        await supabase.storage.from('nss-images').remove([oldFileName]);
        updatedPhotoUrl = null;
      } else if (editImageFile) {
        if (currentUser.photo_url) {
          const oldFileName = currentUser.photo_url.split('/').pop();
          await supabase.storage.from('nss-images').remove([oldFileName]);
        }
        const compressedFile = await compressImage(editImageFile, 2, 800);
        const fileExt = compressedFile.name.split('.').pop();
        const fileName = `registration-${Date.now()}.${fileExt}`;
        await supabase.storage.from('nss-images').upload(fileName, compressedFile);
        updatedPhotoUrl = supabase.storage.from('nss-images').getPublicUrl(fileName).data.publicUrl;
      }

      const finalData = { ...editFormData, photo_url: updatedPhotoUrl };
      
      const { error } = await supabase.from('registrations').update(finalData).eq('id', currentUser.id);
      if (error) throw error;

      const updatedUser = { ...currentUser, ...finalData };
      setCurrentUser(updatedUser);
      localStorage.setItem('nss_user', JSON.stringify(updatedUser));

      setIsEditingProfile(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  // Reusable Profile Card Component
  const ProfileCardContent = ({ user, onClose, onEditClick }) => (
    <div className="flex flex-col w-full max-h-[85vh] md:max-h-[80vh] overflow-hidden text-slate-800 bg-transparent">
      <div className="bg-white/50 p-4 flex flex-col items-center text-center relative border-b border-blue-100 shrink-0">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-full p-1.5 transition focus:outline-none shadow-sm">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <div className="w-20 h-20 rounded-full overflow-hidden border-[3px] border-white shadow-md mb-2 bg-blue-100 flex items-center justify-center shrink-0">
          {user.photo_url ? (
            <img src={user.photo_url} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span className="text-blue-700 font-bold text-3xl tracking-widest">{getInitials(user.full_name)}</span>
          )}
        </div>
        <h3 className="font-black text-slate-900 text-xl md:text-2xl truncate w-full px-2 tracking-wide">{user.full_name}</h3>
        <p className="text-emerald-600 text-sm font-extrabold flex items-center justify-center gap-1 mt-0.5">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg> Active Volunteer
        </p>
      </div>

      <div className="p-4 md:p-5 overflow-y-auto overscroll-contain flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mb-3 border-b border-blue-100 pb-1.5">Academic Info</p>
            <div className="grid grid-cols-2 gap-y-4 gap-x-3 px-1">
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Department</span>
                <span className="text-[14px] font-extrabold text-slate-800">{user.department || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Semester</span>
                <span className="text-[14px] font-extrabold text-slate-800">{user.semester || 'N/A'}</span>
              </div>
              <div className="col-span-2">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Roll No</span>
                <span className="text-[14px] font-extrabold text-slate-800 uppercase tracking-wider">{user.roll_no || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mb-3 border-b border-blue-100 pb-1.5">Personal Details</p>
            <div className="grid grid-cols-2 gap-y-4 gap-x-3 px-1">
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Phone</span>
                <span className="text-[14px] font-extrabold text-slate-800">{user.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">WhatsApp</span>
                <span className="text-[14px] font-extrabold text-slate-800">{user.whatsapp || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">DOB</span>
                <span className="text-[14px] font-extrabold text-slate-800">{user.dob || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Blood Group</span>
                <span className="text-[14px] font-extrabold text-red-600 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.5c3.59 0 6.5-2.91 6.5-6.5 0-4-6.5-12-6.5-12S5.5 11 5.5 15c0 3.59 2.91 6.5 6.5 6.5z" /></svg>
                  {user.blood_group || 'N/A'}
                </span>
              </div>
              {user.current_address && (
                <div className="col-span-2">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Address</span>
                  <span className="text-[13px] font-bold text-slate-700 leading-snug block">{user.current_address}</span>
                </div>
              )}
            </div>
          </div>

          {user.bio && (
            <div>
              <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mb-3 border-b border-blue-100 pb-1.5">About Me</p>
              <p className="text-[13px] text-slate-700 font-medium italic leading-relaxed bg-white/60 p-3.5 rounded-xl border border-blue-100 px-3 mx-1">"{user.bio}"</p>
            </div>
          )}
        </div>
      </div>
      <div className="p-3 md:p-4 bg-white/50 border-t border-blue-100 flex flex-col sm:flex-row gap-2.5 shrink-0">
        <button onClick={onEditClick} className="flex-1 bg-blue-600 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition shadow-sm text-sm border border-blue-700 hover:scale-[1.02] active:scale-[0.98]">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg> Update Profile
        </button>
        <button onClick={handleLogout} className="flex-1 bg-red-50 text-red-600 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 transition shadow-sm text-sm border border-red-200 hover:scale-[1.02] active:scale-[0.98]">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <nav className="bg-white/10 bg-gradient-to-r from-white/95 via-gray-500/70 to-black/80 backdrop-blur-2xl backdrop-saturate-200 shadow-[0_8px_32px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,0.4),inset_0_-1px_1px_rgba(255,255,255,0.1)] sticky top-0 z-50 border-b border-white/20 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20 gap-2 w-full">
            
            <div 
              className="flex items-center gap-2 md:gap-3 flex-1 min-w-0 overflow-hidden pr-3 cursor-pointer select-none"
              onMouseDown={handlePressStart}
              onMouseUp={handlePressEnd}
              onMouseLeave={handlePressEnd}
              onTouchStart={handlePressStart}
              onTouchEnd={handlePressEnd}
            >
              <img
                src="/nss-logo.png"
                alt="NSS Logo"
                className="w-10 h-10 md:w-14 md:h-14 object-contain shrink-0 drop-shadow-md"
              />
              <div className="flex flex-col justify-center flex-1 min-w-0">
                <h1 className="text-sm sm:text-base md:text-xl font-bold text-slate-900 leading-tight truncate w-full drop-shadow-sm">Banwarilal Bhalotia College</h1>
                <p className="text-[10px] md:text-sm font-semibold text-blue-800 truncate w-full drop-shadow-sm">NSS Unit</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 lg:gap-3 font-semibold text-white shrink-0">
              {['home', 'programs', 'committee', 'about', 'contact'].map((section) => (
                <a 
                  key={section}
                  href={`#${section}`} 
                  onClick={() => handleNavClick(section)} 
                  className={`relative px-4 py-2 rounded-full font-bold transition-all duration-300 capitalize backdrop-blur-sm border transform ${
                    activeSection === section 
                      ? 'bg-blue-600 text-white border-blue-500 shadow-[0_4px_12px_rgba(29,78,216,0.3)]' 
                      : 'bg-white/10 text-gray-200 border-white/10 hover:bg-white/20 hover:shadow-md hover:text-white hover:-translate-y-0.5'
                  }`}
                >
                  {section}
                </a>
              ))}

              {currentUser ? (
                <div className="relative ml-4 pl-4 border-l border-gray-200">
                  <div className="hover:scale-105 transition transform cursor-pointer">
                    <UserAvatar user={currentUser} onClick={() => setShowDesktopProfile(!showDesktopProfile)} />
                  </div>
                </div>
              ) : (
                <button onClick={onOpenLogin} className="bg-blue-600/80 bg-gradient-to-b from-blue-500/50 to-blue-700/50 backdrop-blur-xl backdrop-saturate-200 shadow-[0_4px_16px_rgba(29,78,216,0.3),inset_0_1px_1px_rgba(255,255,255,0.3)] text-white border border-blue-400/30 px-7 py-2.5 rounded-full hover:scale-105 transition-transform duration-300 font-bold text-sm ml-2 focus:outline-none">LOGIN</button>
              )}
            </div>

            <div className="md:hidden flex items-center shrink-0">
              {currentUser ? (
                <UserAvatar user={currentUser} onClick={toggleMenu} />
              ) : (
                <button onClick={toggleMenu} className="text-white hover:text-blue-300 focus:outline-none p-1.5 shrink-0 bg-white/10 rounded-lg border border-white/20 shadow-sm backdrop-blur-md">
                  {isMobileMenuOpen ? (
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                  ) : (
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className={`fixed inset-0 bg-black/40 z-[60] md:hidden transition-opacity duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={closeAllMenus}></div>
      
      <div className={`fixed top-0 right-0 w-[280px] h-fit max-h-[100dvh] bg-slate-900 shadow-2xl z-[70] md:hidden flex flex-col transform origin-top-right transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-bl-3xl border-l border-b border-slate-700 overflow-hidden will-change-transform ${isMobileMenuOpen ? 'opacity-100 scale-100 translate-y-0 visible' : 'opacity-0 scale-95 -translate-y-2 invisible'}`}>
        
        {currentUser ? (
          <button onClick={(e) => { e.preventDefault(); closeAllMenus(); setShowMobileProfile(true); }} className="w-full bg-slate-800 hover:bg-slate-700 transition-colors p-6 flex flex-col items-center text-center shrink-0 relative group focus:outline-none border-b border-slate-700">
            <span onClick={(e) => { e.preventDefault(); e.stopPropagation(); closeAllMenus(); }} className="absolute top-5 right-5 text-blue-200 hover:text-white p-1">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </span>
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/50 shadow-[0_0_15px_rgba(255,255,255,0.2)] mb-3 shrink-0">
               {currentUser.photo_url ? <img src={currentUser.photo_url} alt="Profile" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-800 text-white font-bold text-2xl flex items-center justify-center tracking-widest">{getInitials(currentUser.full_name)}</div>}
            </div>
            <p className="font-extrabold text-white text-lg leading-tight truncate w-full">{currentUser.full_name}</p>
            <p className="text-xs text-blue-200 mt-1.5 font-bold flex items-center justify-center gap-1 bg-slate-900/50 py-1 px-3 rounded-full border border-slate-600">
              View Profile <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
            </p>
          </button>
        ) : (
           <div className="p-5 text-right border-b border-slate-700 bg-slate-800 flex justify-between items-center">
             <span className="font-extrabold text-white text-lg tracking-tight pl-2 drop-shadow-sm">Menu</span>
             <button onClick={closeAllMenus} className="text-gray-300 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-full p-2 transition-colors">
               <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
           </div>
        )}

        <div className="overflow-y-auto py-4 px-4 space-y-2.5 shrink [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <a href="#home" onClick={() => handleNavClick('home')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-sm transition-colors border ${activeSection === 'home' ? 'bg-blue-600 text-white border-blue-500 shadow-sm' : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'}`}>
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> Home
          </a>
          
          <a href="#programs" onClick={() => handleNavClick('programs')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-sm transition-colors border ${activeSection === 'programs' ? 'bg-blue-600 text-white border-blue-500 shadow-sm' : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'}`}>
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg> Activities
          </a>
          
          <a href="#committee" onClick={() => handleNavClick('committee')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-sm transition-colors border ${activeSection === 'committee' ? 'bg-blue-600 text-white border-blue-500 shadow-sm' : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'}`}>
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> Committee
          </a>
          
          <a href="#about" onClick={() => handleNavClick('about')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-sm transition-colors border ${activeSection === 'about' ? 'bg-blue-600 text-white border-blue-500 shadow-sm' : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'}`}>
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> About Us
          </a>
          <a href="#contact" onClick={() => handleNavClick('contact')} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-sm transition-colors border ${activeSection === 'contact' ? 'bg-blue-600 text-white border-blue-500 shadow-sm' : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'}`}>
            <Icons.Mail className="w-5 h-5 shrink-0" /> Contact
          </a>
          
          {!currentUser && (
            <div className="pt-3 mt-2 border-t border-slate-200/60">
              <button onClick={() => { closeAllMenus(); onOpenLogin(); }} className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 rounded-xl shadow-sm hover:bg-blue-700 font-extrabold text-sm w-full transition-colors border border-blue-500">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>
                LOGIN / JOIN
              </button>
            </div>
          )}
        </div>
        
        {currentUser && (
           <div className="p-4 shrink-0 bg-slate-800 border-t border-slate-700">
              <button onClick={handleLogout} className="w-full py-3 bg-red-500/20 text-red-400 font-extrabold text-sm rounded-xl transition flex items-center justify-center gap-2 border border-red-500/30 shadow-sm hover:bg-red-500/30 hover:text-red-300">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" /></svg> Logout
              </button>
           </div>
        )}
      </div>

      {showMobileProfile && currentUser && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 md:hidden">
          <div className="absolute inset-0 bg-black/40 transition-opacity" onClick={closeAllMenus}></div>
          <div className="relative z-10 w-full max-w-sm bg-gradient-to-br from-sky-50 to-blue-50 shadow-2xl rounded-3xl overflow-hidden flex flex-col max-h-[88dvh] md:max-h-[90vh] animate-fade-in-up border border-blue-100">
            <ProfileCardContent user={currentUser} onClose={closeAllMenus} onEditClick={openEditModal} />
          </div>
        </div>
      )}

      {/* DESKTOP PROFILE MODAL (Rendered outside Nav to fix backdrop-filter bug) */}
      {showDesktopProfile && currentUser && (
        <div className="fixed inset-0 z-[100] hidden md:flex justify-center pointer-events-none">
          {/* Invisible clickable backdrop */}
          <div className="absolute inset-0 pointer-events-auto" onClick={() => setShowDesktopProfile(false)}></div>
          
          {/* Container matching Navbar's max-w-7xl constraints */}
          <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            {/* Profile Card positioned relative to this container */}
            <div className="absolute right-4 sm:right-6 lg:right-8 top-[72px] w-[380px] bg-gradient-to-br from-sky-50 to-blue-50 shadow-2xl rounded-3xl overflow-hidden flex flex-col overscroll-contain animate-fade-in-up pointer-events-auto border border-blue-100">
              <ProfileCardContent user={currentUser} onClose={() => setShowDesktopProfile(false)} onEditClick={openEditModal} />
            </div>
          </div>
        </div>
      )}

      {isEditingProfile && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 transition-opacity" onClick={() => setIsEditingProfile(false)}></div>
          <div className="relative z-10 w-full max-w-2xl bg-gradient-to-br from-sky-50 to-blue-50 shadow-2xl rounded-3xl overflow-hidden flex flex-col max-h-[88dvh] md:max-h-[90vh] animate-fade-in-up border border-blue-100">
            <div className="bg-white/50 p-4 md:p-5 flex justify-between items-center text-slate-800 shrink-0 border-b border-blue-100">
              <h3 className="font-black text-base md:text-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                Update Profile
              </h3>
              <button onClick={() => setIsEditingProfile(false)} className="text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-full p-1.5 transition shadow-sm focus:outline-none">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={submitProfileUpdate} className="p-4 md:p-6 overflow-y-auto flex flex-col gap-4 bg-transparent text-slate-800 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="flex flex-col items-center justify-center mb-2">
                <div className="relative group cursor-pointer mb-2">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-[3px] border-white shadow-md bg-blue-100 flex items-center justify-center">
                    {editImageFile ? (
                      <img src={URL.createObjectURL(editImageFile)} alt="New" className="w-full h-full object-cover" />
                    ) : currentUser?.photo_url && !removeImage ? (
                      <img src={currentUser.photo_url} alt="Current" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-blue-700 font-bold text-3xl tracking-widest">{getInitials(currentUser?.full_name)}</span>
                    )}
                  </div>
                  <label className="absolute inset-0 bg-black/60 backdrop-blur-sm text-white flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border border-white/20">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    <input type="file" accept="image/*" onChange={(e) => { setEditImageFile(e.target.files[0]); setRemoveImage(false); }} className="hidden" />
                  </label>
                </div>
                <div className="flex gap-3 mt-1 items-center">
                  <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{(currentUser?.photo_url || editImageFile) && !removeImage ? 'Tap to change' : 'Tap to add photo'}</span>
                  {(currentUser?.photo_url || editImageFile) && !removeImage && (
                    <button type="button" onClick={() => { setRemoveImage(true); setEditImageFile(null); }} className="text-[10px] text-red-500 hover:text-red-600 font-bold uppercase tracking-widest">Remove</button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                  <input type="text" name="full_name" value={editFormData.full_name} onChange={handleEditInputChange} required className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Phone Number</label>
                  <input type="tel" name="phone" value={editFormData.phone} onInput={handlePhoneInput} maxLength="10" className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">WhatsApp Number</label>
                  <input type="tel" name="whatsapp" value={editFormData.whatsapp} onInput={handlePhoneInput} maxLength="10" className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Department</label>
                  <input type="text" name="department" value={editFormData.department} onChange={handleEditInputChange} placeholder="e.g. B.Sc Physics" className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm placeholder-slate-400" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Semester</label>
                  <select name="semester" value={editFormData.semester} onChange={handleEditInputChange} className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm cursor-pointer appearance-none">
                    <option value="">Select Semester</option>
                    <option value="1st">1st Sem</option>
                    <option value="2nd">2nd Sem</option>
                    <option value="3rd">3rd Sem</option>
                    <option value="4th">4th Sem</option>
                    <option value="5th">5th Sem</option>
                    <option value="6th">6th Sem</option>
                    <option value="7th">7th Sem</option>
                    <option value="8th">8th Sem</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">College Roll No</label>
                  <input type="text" name="roll_no" value={editFormData.roll_no} onChange={handleEditInputChange} className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 uppercase shadow-sm placeholder-slate-400" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Date of Birth</label>
                    <input type="date" name="dob" value={editFormData.dob} onChange={handleEditInputChange} className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Blood Group</label>
                    <select name="blood_group" value={editFormData.blood_group} onChange={handleEditInputChange} className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-bold text-red-600 shadow-sm cursor-pointer appearance-none">
                      <option value="">Select</option>
                      <option value="A+">A+</option><option value="A-">A-</option>
                      <option value="B+">B+</option><option value="B-">B-</option>
                      <option value="O+">O+</option><option value="O-">O-</option>
                      <option value="AB+">AB+</option><option value="AB-">AB-</option>
                    </select>
                  </div>
                </div>
                <div className="md:col-span-2 mt-2">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Current Address</label>
                  <textarea name="current_address" value={editFormData.current_address} onChange={handleEditInputChange} rows="2" placeholder="Your full address..." className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm placeholder-slate-400"></textarea>
                </div>
                <div className="md:col-span-2 pt-2">
                  <h4 className="text-[11px] md:text-xs font-bold text-blue-800 mb-3 uppercase tracking-widest border-b border-blue-100 pb-2">About You</h4>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5 ml-1">Short Bio</label>
                  <textarea name="bio" value={editFormData.bio} onChange={handleEditInputChange} rows="2" placeholder="Write something about yourself..." className="w-full p-3 bg-white border border-blue-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition text-sm font-semibold text-slate-800 shadow-sm placeholder-slate-400"></textarea>
                </div>
              </div>
              <div className="flex gap-3 mt-4 shrink-0 border-t border-blue-100 pt-4">
                <button type="button" onClick={() => setIsEditingProfile(false)} className="w-1/3 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition text-sm shadow-sm hover:scale-[1.02] active:scale-[0.98]">Cancel</button>
                <button type="submit" disabled={savingProfile} className={`w-2/3 font-bold py-3.5 rounded-xl transition shadow-lg text-sm flex items-center justify-center gap-2 ${savingProfile ? 'bg-blue-400 text-white cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98]'}`}>
                  {savingProfile ? <span className="animate-pulse">Updating Data...</span> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN CONFIRMATION MODAL */}
      {showAdminWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" onClick={() => setShowAdminWarning(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 md:p-8 text-center animate-fade-in-up">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-sm">
              <svg className="w-8 h-8 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="font-extrabold text-xl text-slate-900 mb-2">Admin Access</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Are you sure you want to leave the public site and proceed to the Admin Panel?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowAdminWarning(false)} 
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition text-sm shadow-sm"
              >
                Cancel
              </button>
              <button 
                onClick={confirmAdminAccess} 
                className="flex-1 py-3 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition text-sm shadow-md"
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// SECTION 3: HERO SECTION
// Purpose: Implemented flawless touch swipe logic using useRef to prevent 
// stale state closure bugs. Improved dark overlay for better text contrast.
// ============================================================================
const HeroSection = ({ title, subtitle, sliderUrls, onOpenRegister }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartX = useRef(null); // Fix: Replaced state with ref for accurate touch tracking
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('nss_user'));

  useEffect(() => {
    const checkAuth = () => setIsLoggedIn(!!localStorage.getItem('nss_user'));
    window.addEventListener('nss_user_logged_in', checkAuth);
    window.addEventListener('nss_user_logged_out', checkAuth);
    return () => {
      window.removeEventListener('nss_user_logged_in', checkAuth);
      window.removeEventListener('nss_user_logged_out', checkAuth);
    };
  }, []);

  const defaultImages = [
    "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070",
    "https://images.unsplash.com/photo-1529390079861-591de354faf5?q=80&w=2070",
    "https://images.unsplash.com/photo-1511649475669-e288648b2339?q=80&w=2070",
  ];

  const images = sliderUrls && sliderUrls.length > 0 ? sliderUrls : defaultImages;

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % images.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));

  // Auto-play interval
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 5000); // 5 seconds is better for reading
    return () => clearInterval(timer);
  }, [images.length]);

  const onTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchEndEvent = (e) => {
    if (touchStartX.current === null) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const swipeDistance = touchStartX.current - touchEndX;
    const minSwipeDistance = 50;

    if (swipeDistance > minSwipeDistance) {
      nextSlide();
    } else if (swipeDistance < -minSwipeDistance) {
      prevSlide();
    }
    
    touchStartX.current = null; // Reset
  };

  return (
    <header 
      className="relative w-full h-[400px] sm:h-[450px] md:h-[500px] lg:h-[650px] flex flex-col items-center justify-center text-center text-white overflow-hidden bg-[#0B1120]" 
      id="home"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEndEvent}
    >
      {/* Background Slider */}
      {images.map((imgUrl, index) => (
        <div
          key={index}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"}`}
        >
          <img
            src={imgUrl}
            alt="NSS Slide"
            className="absolute inset-0 w-full h-full object-cover will-change-opacity"
          />
        </div>
      ))}

      {/* Improved Gradient Overlay for better contrast on any image */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1120]/60 via-[#0B1120]/40 to-[#0B1120]/95 z-20 pointer-events-none"></div>

      {/* Content Area */}
      <div className="relative z-30 px-6 sm:px-12 flex flex-col items-center w-full max-w-4xl mx-auto pb-6 md:pb-0">
        <div className="inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-sm mb-4 md:mb-5">
          <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-blue-400 animate-pulse"></span>
          <span className="text-[9px] md:text-xs font-bold text-blue-50 uppercase tracking-widest">National Service Scheme</span>
        </div>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-3 md:mb-4 text-white drop-shadow-lg leading-tight whitespace-pre-line tracking-tight pointer-events-none">
          {title}
        </h1>
        
        <p className="text-xs sm:text-sm md:text-lg font-medium mb-6 md:mb-8 text-blue-50/90 max-w-2xl leading-relaxed drop-shadow-md line-clamp-3 md:line-clamp-none pointer-events-none">
          {subtitle}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {!isLoggedIn && (
            <button
              onClick={onOpenRegister}
              className="flex items-center justify-center gap-2 bg-blue-700 text-white px-6 py-3 md:px-8 md:py-3.5 rounded-full text-sm md:text-base font-bold hover:bg-blue-800 transition-all shadow-[0_4px_20px_rgba(29,78,216,0.5)] w-full sm:w-auto"
            >
              Join as Volunteer <Icons.ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          )}
          <a
            href="#programs"
            className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-md text-white px-6 py-3 md:px-8 md:py-3.5 rounded-full text-sm md:text-base font-bold hover:bg-white/20 transition-all border border-white/30 w-full sm:w-auto"
          >
            Explore Activities
          </a>
        </div>
      </div>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 md:bottom-6 z-30 flex gap-2.5 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full transition-all duration-300 ${index === currentSlide ? "bg-white w-5 md:w-6" : "bg-white/40 hover:bg-white/80"}`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </header>
  );
};

// ============================================================================
// SECTION 4: RECENT ACTIVITIES
// ============================================================================
const RecentActivities = ({ events }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    if (selectedEvent) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [selectedEvent]);

  const getEventStatus = (start, end) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (today < startDate) return { text: "Upcoming", color: "bg-amber-50 text-amber-800 border-amber-200" };
    if (today > endDate) return { text: "Past Event", color: "bg-slate-100 text-slate-600 border-slate-200" };
    return { text: "Active Now", color: "bg-emerald-50 text-emerald-800 border-emerald-200 animate-pulse" };
  };

  const getCount = (text) => {
    if (!text || text.trim() === "") return 0;
    return text.split(",").filter((name) => name.trim() !== "").length;
  };

  return (
    <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 bg-[#faf9f6]" id="programs">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3 tracking-tight">
            Recent <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700">Activities</span>
          </h2>
          <div className="h-1 w-12 bg-gradient-to-r from-blue-700 to-indigo-700 mx-auto rounded-full mb-3"></div>
          <p className="text-slate-500 font-medium text-xs md:text-sm">Discover the impact our volunteers are making in the community.</p>
        </div>

        {events.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl text-center border border-slate-200 shadow-sm">
            <p className="text-slate-500 text-sm">No events published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {events.map((evt) => {
              const status = getEventStatus(evt.start_date, evt.end_date);
              return (
                <div
                  key={evt.id}
                  className="group bg-white rounded-3xl shadow-[0_8px_30px_rgb(37,99,235,0.06)] hover:shadow-[0_12px_40px_rgb(37,99,235,0.12)] overflow-hidden border border-blue-50/60 transition-all duration-500 hover:-translate-y-2 flex flex-col cursor-pointer relative"
                  onClick={() => setSelectedEvent(evt)}
                >
                  <div className="relative h-40 md:h-48 overflow-hidden">
                    <img
                      src={evt.banner_url}
                      alt={evt.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-90"></div>
                    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] md:text-xs font-bold border shadow-sm backdrop-blur-md ${status.color}`}>
                      {status.text}
                    </div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="font-extrabold text-base md:text-lg text-white leading-tight line-clamp-2 drop-shadow-md">
                        {evt.title}
                      </h3>
                    </div>
                  </div>
                  
                  <div className="p-5 md:p-6 flex-1 flex flex-col relative bg-white">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-700 mb-3 bg-blue-50/60 w-max px-2.5 py-1.5 rounded-lg border border-blue-100 shadow-sm">
                      <Icons.Calendar className="w-3.5 h-3.5" />
                      {evt.start_date} {evt.start_date !== evt.end_date && ` - ${evt.end_date}`}
                    </div>
                    <p className="text-slate-500 text-xs md:text-sm leading-relaxed line-clamp-2 mb-3 flex-1">
                      {evt.description || "Detailed report for this event is currently being updated. Click to view more."}
                    </p>
                    <div className="mt-auto flex items-center text-blue-700 font-bold text-[11px] md:text-xs group-hover:text-blue-800 transition-colors">
                      View Details <Icons.ArrowRight className="w-3 h-3 ml-1 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* EVENT DETAILED MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[80] p-4 overflow-hidden">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[88dvh] md:max-h-[90vh] flex flex-col relative overflow-hidden animate-fade-in-up">
            <div className="bg-slate-900 p-4 flex justify-between items-center text-white shrink-0 z-20 border-b-4 border-blue-700">
              <h3 className="font-extrabold text-sm md:text-lg tracking-wide flex items-center gap-2">
                Event Overview
              </h3>
              <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-white bg-slate-800 rounded-full p-1 transition focus:outline-none">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="overflow-y-auto flex-1 custom-scrollbar">
              <div className="w-full bg-slate-50 border-b border-slate-100 relative">
                <img src={selectedEvent.banner_url} alt="Banner" loading="lazy" className="w-full h-auto max-h-[250px] object-cover mx-auto" />
              </div>

              <div className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                  <h2 className="text-xl md:text-3xl font-extrabold text-slate-900 leading-tight">
                    {selectedEvent.title}
                  </h2>
                  <span className={`px-3 py-1 rounded-full text-[10px] md:text-xs font-bold border ${getEventStatus(selectedEvent.start_date, selectedEvent.end_date).color}`}>
                    {getEventStatus(selectedEvent.start_date, selectedEvent.end_date).text}
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 mb-5 bg-blue-50 border border-blue-100 text-blue-800 font-bold px-3 py-1.5 rounded-lg text-xs">
                  <Icons.Calendar className="w-4 h-4" />
                  {selectedEvent.start_date} {selectedEvent.start_date !== selectedEvent.end_date && ` to ${selectedEvent.end_date}`}
                </div>

                {selectedEvent.description && (
                  <div className="mb-6">
                    <h4 className="font-bold text-slate-800 text-sm md:text-base mb-2 flex items-center gap-2 border-b border-slate-100 pb-1.5">
                      <Icons.Document className="w-4 h-4 text-blue-700" /> Description
                    </h4>
                    <p className="text-slate-600 whitespace-pre-line leading-relaxed text-xs md:text-sm">
                      {selectedEvent.description}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="font-extrabold text-blue-800 mb-1.5 flex items-center gap-2 text-xs md:text-sm">
                      <Icons.Users className="w-4 h-4" /> Volunteers ({getCount(selectedEvent.volunteers_present)})
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {selectedEvent.volunteers_present || <span className="text-slate-400 italic">Participation details pending.</span>}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="font-extrabold text-purple-800 mb-1.5 flex items-center gap-2 text-xs md:text-sm">
                      <Icons.AcademicCap className="w-4 h-4" /> Teachers ({getCount(selectedEvent.teachers_present)})
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {selectedEvent.teachers_present || <span className="text-slate-400 italic">Teacher details pending.</span>}
                    </p>
                  </div>
                </div>

                {selectedEvent.gallery_urls && selectedEvent.gallery_urls.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm md:text-base mb-2 flex items-center gap-2 border-b border-slate-100 pb-1.5">
                      <Icons.Photo className="w-4 h-4 text-blue-700" /> Event Gallery
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {selectedEvent.gallery_urls.map((url, i) => (
                        <a href={url} target="_blank" rel="noreferrer" key={i} className="block overflow-hidden rounded-lg shadow-sm border border-slate-200">
                          <img src={url} alt="Gallery" loading="lazy" className="w-full h-20 object-cover hover:scale-110 transition duration-500" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

// ============================================================================
// SECTION 5: COMMITTEE COMPONENT
// ============================================================================
const CommitteeCard = ({ member, onImageClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const charLimit = 90;
  const hasLongAbout = member.about && member.about.length > charLimit;

  return (
    <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(37,99,235,0.06)] border border-blue-50/60 overflow-hidden flex flex-col hover:shadow-[0_12px_40px_rgb(37,99,235,0.12)] hover:-translate-y-2 transition-all duration-500 p-6 md:p-8 text-center group h-fit relative z-10">
      <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-blue-50/80 via-slate-50/50 to-white -z-10 group-hover:from-blue-100/60 group-hover:to-slate-50/40 transition-colors duration-500"></div>
      
      <div className="relative w-24 h-24 md:w-28 md:h-28 mx-auto mb-4 rounded-full overflow-hidden border-[4px] border-white shadow-lg shrink-0 bg-slate-50 flex items-center justify-center group-hover:shadow-xl transition-all duration-500">
        {member.image_url ? (
          <img
            src={member.image_url}
            alt={member.name}
            loading="lazy"
            className="w-full h-full object-cover cursor-zoom-in group-hover:scale-110 transition duration-500"
            onClick={() => onImageClick(member.image_url)}
            title="Click to zoom"
          />
        ) : (
          <svg className="w-10 h-10 md:w-12 md:h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
        )}
      </div>

      <h4 className="font-extrabold text-slate-900 text-base md:text-lg leading-tight mb-1">
        {member.name}
      </h4>
      <p className="text-[10px] md:text-xs text-blue-700 font-bold mb-3 bg-blue-50 py-1 px-3 rounded-full inline-block mx-auto border border-blue-100">
        {member.designation}
      </p>

      {member.about && (
        <div className="text-[11px] md:text-xs text-slate-500 leading-relaxed flex flex-col items-center border-t border-slate-100 pt-3">
          <p className="transition-all duration-300 text-center w-full break-words">
            {isExpanded ? member.about : hasLongAbout ? `${member.about.substring(0, charLimit)}...` : member.about}
          </p>

          {hasLongAbout && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 flex items-center justify-center gap-1 text-blue-700 font-bold hover:text-blue-900 transition focus:outline-none"
            >
              {isExpanded ? <>Show Less <Icons.ChevronUp className="w-3 h-3" /></> : <>Read More <Icons.ChevronDown className="w-3 h-3" /></>}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const CommitteeSection = ({ members }) => {
  const [zoomedImage, setZoomedImage] = useState(null);

  useEffect(() => {
    if (zoomedImage) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [zoomedImage]);

  return (
    <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 bg-[#faf9f6]" id="committee">
      <div className="max-w-7xl mx-auto text-center">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3 tracking-tight">
            Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700">Committee</span>
          </h2>
          <div className="h-1 w-12 bg-gradient-to-r from-blue-700 to-indigo-700 mx-auto rounded-full mb-3"></div>
          <p className="text-slate-500 font-medium text-xs md:text-sm">Meet the dedicated leaders guiding our NSS unit.</p>
        </div>

        {members.length === 0 ? (
          <p className="text-slate-500 text-sm">Committee details will be updated soon.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 items-start">
            {members.map((member) => (
              <CommitteeCard key={member.id} member={member} onImageClick={setZoomedImage} />
            ))}
          </div>
        )}
      </div>

      {zoomedImage && (
        <div className="fixed inset-0 bg-slate-900/90 flex items-center justify-center z-[80] p-4 cursor-zoom-out backdrop-blur-sm transition-opacity duration-300" onClick={() => setZoomedImage(null)}>
          <div className="relative max-w-3xl max-h-[90vh]">
            <img src={zoomedImage} alt="Zoomed Profile" className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border-4 border-white/10" onClick={(e) => e.stopPropagation()} />
            <button onClick={() => setZoomedImage(null)} className="absolute -top-10 right-0 text-slate-400 hover:text-white transition font-bold bg-slate-800 rounded-full p-1.5">
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

// ============================================================================
// SECTION 6: ABOUT SECTION
// ============================================================================
const AboutSection = ({ heading, text, imageUrls }) => {
  const images = imageUrls && imageUrls.length > 0 ? imageUrls : ["https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80"];
  
  return (
  <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 bg-[#faf9f6] relative overflow-hidden" id="about">
    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-blue-400/10 blur-3xl pointer-events-none"></div>
    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-400/10 blur-3xl pointer-events-none"></div>

    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16 bg-white/70 backdrop-blur-md p-8 md:p-12 rounded-[2.5rem] shadow-[0_8px_30px_rgb(37,99,235,0.06)] border border-blue-50/60 relative z-10">
      
      {/* TEXT SIDE */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center text-center lg:text-left order-1 lg:order-2">
        <div className="inline-flex items-center justify-center lg:justify-start gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px] md:text-xs uppercase tracking-widest w-max mb-3 mx-auto lg:mx-0 border border-blue-100">
          Know Us Better
        </div>
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-slate-900 mb-4 leading-tight tracking-tight">
          {heading || "About Our NSS Unit"}
        </h2>
        <div className="h-1 w-12 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-full mb-4 mx-auto lg:mx-0"></div>
        
        <p className="text-xs md:text-sm text-slate-500 mb-5 leading-relaxed font-medium text-justify md:text-left">
          {text || "The National Service Scheme (NSS) is a Central Sector Scheme of Government of India, Ministry of Youth Affairs & Sports. It provides an opportunity to the student youth to take part in various government-led community service activities & programmes."}
        </p>

        <ul className="space-y-2 mb-6 text-left mx-auto lg:mx-0 w-full">
          {[
            "Develop competence required for group-living and sharing of responsibilities.",
            "Gain skills in mobilizing community participation.",
            "Acquire leadership qualities and democratic attitudes."
          ].map((item, index) => (
            <li key={index} className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-blue-50 shadow-sm">
              <svg className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span className="text-slate-700 font-medium text-xs md:text-sm leading-tight">{item}</span>
            </li>
          ))}
        </ul>

        <a href="#programs" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-full hover:bg-blue-700 transition-all duration-300 w-full sm:w-max shadow-lg hover:shadow-blue-700/30 text-sm mx-auto lg:mx-0 hover:-translate-y-0.5">
          See Our Impact <Icons.ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* IMAGE SIDE */}
      <div className="w-full lg:w-1/2 relative group order-2 lg:order-1 h-[250px] md:h-[350px]">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-[2rem] transform -rotate-3 scale-105 opacity-60 group-hover:rotate-0 transition-transform duration-700 shadow-inner"></div>
        
        {images.length === 1 && (
          <div className="relative w-full h-full rounded-[2rem] overflow-hidden shadow-xl border-[6px] border-white bg-white z-10">
            <img src={images[0]} alt="About NSS" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 will-change-transform" />
          </div>
        )}
        
        {images.length === 2 && (
          <div className="relative w-full h-full flex gap-3 z-10">
            <div className="w-1/2 h-full rounded-[2rem] overflow-hidden shadow-lg border-[4px] border-white bg-white"><img src={images[0]} alt="About 1" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 will-change-transform" /></div>
            <div className="w-1/2 h-[85%] mt-auto rounded-[2rem] overflow-hidden shadow-lg border-[4px] border-white bg-white"><img src={images[1]} alt="About 2" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 will-change-transform" /></div>
          </div>
        )}

        {images.length === 3 && (
          <div className="relative w-full h-full flex gap-3 z-10">
            <div className="w-[55%] h-full rounded-[2rem] overflow-hidden shadow-lg border-[4px] border-white bg-white">
              <img src={images[0]} alt="About 1" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 will-change-transform" />
            </div>
            <div className="w-[45%] h-full flex flex-col gap-3">
              <div className="h-1/2 w-full rounded-[1.5rem] overflow-hidden shadow-lg border-[4px] border-white bg-white"><img src={images[1]} alt="About 2" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 will-change-transform" /></div>
              <div className="h-1/2 w-full rounded-[1.5rem] overflow-hidden shadow-lg border-[4px] border-white bg-white"><img src={images[2]} alt="About 3" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 will-change-transform" /></div>
            </div>
          </div>
        )}

      </div>

    </div>
  </section>
  );
};

// ============================================================================
// SECTION 7: FOOTER & LOADING COMPONENTS
// ============================================================================

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#faf9f6] flex-col relative overflow-hidden">
    <GlobalStyles />
    <div className="z-10 flex flex-col items-center px-4 w-full animate-fade-in-up">
      <img src="/nss-logo.png" alt="NSS Logo" className="w-20 h-20 md:w-24 md:h-24 mb-6 animate-pulse drop-shadow-lg" />
      <h2 className="text-2xl md:text-4xl lg:text-5xl font-black uppercase animate-motto text-center whitespace-nowrap tracking-widest">
        NOT ME BUT YOU
      </h2>
      <div className="mt-8 flex gap-2.5">
        <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  </div>
);

const Footer = ({ finalData }) => (
  <footer className="bg-white/10 bg-gradient-to-b md:bg-gradient-to-r from-white/95 via-gray-500/70 to-black/90 backdrop-blur-2xl backdrop-saturate-200 py-16 px-4 sm:px-6 lg:px-8 border-t border-white/30 relative overflow-hidden shadow-[inset_0_1px_2px_rgba(255,255,255,0.4)]" id="contact">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 mb-10">
      <div className="flex flex-col items-center md:items-start text-center md:text-left">
        <div className="flex items-center gap-3 mb-4">
          <img src="/nss-logo.png" alt="NSS Logo" className="w-12 h-12 object-contain drop-shadow-md" />
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg leading-none drop-shadow-sm">NSS Unit</h3>
            <p className="text-blue-800 text-xs font-bold uppercase tracking-widest mt-1 drop-shadow-sm">B.B. College</p>
          </div>
        </div>
        <p className="text-sm text-slate-700 font-medium leading-relaxed max-w-xs drop-shadow-sm">
          Empowering youth through community service. Join us in making a difference and building a better society together.
        </p>
      </div>
      <div className="flex flex-col items-center md:items-start">
        <h4 className="font-bold text-white text-base mb-5 uppercase tracking-widest drop-shadow-md">Get In Touch</h4>
        <div className="space-y-3.5 w-full max-w-xs">
          {finalData.contact_email && <a href={`mailto:${finalData.contact_email}`} className="flex items-center gap-3 text-sm text-gray-100 hover:text-white transition group w-fit mx-auto md:mx-0"><div className="bg-black/20 backdrop-blur-md border border-white/10 p-2 rounded-lg group-hover:bg-blue-600 transition shadow-sm"><Icons.Mail className="w-4 h-4 text-white" /></div><span className="drop-shadow-sm">{finalData.contact_email}</span></a>}
          {finalData.contact_phone && <a href={`tel:${finalData.contact_phone}`} className="flex items-center gap-3 text-sm text-gray-100 hover:text-white transition group w-fit mx-auto md:mx-0"><div className="bg-black/20 backdrop-blur-md border border-white/10 p-2 rounded-lg group-hover:bg-blue-600 transition shadow-sm"><Icons.Phone className="w-4 h-4 text-white" /></div><span className="drop-shadow-sm">{finalData.contact_phone}</span></a>}
          {finalData.contact_whatsapp && <a href={`https://wa.me/${finalData.contact_whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm text-gray-100 hover:text-white transition group w-fit mx-auto md:mx-0"><div className="bg-black/20 backdrop-blur-md border border-white/10 p-2 rounded-lg group-hover:bg-green-600 transition shadow-sm"><Icons.Whatsapp className="w-4 h-4 text-white" /></div><span className="drop-shadow-sm">{finalData.contact_whatsapp}</span></a>}
        </div>
      </div>
      <div className="flex flex-col items-center md:items-start">
        <h4 className="font-bold text-white text-base mb-5 uppercase tracking-widest drop-shadow-md">Follow Us</h4>
        <div className="flex gap-3">
          {finalData.social_facebook && <a href={finalData.social_facebook} target="_blank" rel="noreferrer" className="bg-black/20 backdrop-blur-md border border-white/10 p-3 rounded-xl text-white hover:bg-blue-600 transition shadow-sm hover:shadow-lg hover:-translate-y-1"><Icons.Facebook className="w-5 h-5" /></a>}
          {finalData.social_instagram && <a href={finalData.social_instagram} target="_blank" rel="noreferrer" className="bg-black/20 backdrop-blur-md border border-white/10 p-3 rounded-xl text-white hover:bg-pink-600 transition shadow-sm hover:shadow-lg hover:-translate-y-1"><Icons.Instagram className="w-5 h-5" /></a>}
          {finalData.social_youtube && <a href={finalData.social_youtube} target="_blank" rel="noreferrer" className="bg-black/20 backdrop-blur-md border border-white/10 p-3 rounded-xl text-white hover:bg-red-600 transition shadow-sm hover:shadow-lg hover:-translate-y-1"><Icons.Youtube className="w-5 h-5" /></a>}
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto pt-6 border-t border-black/10 md:border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
      <p className="font-semibold text-gray-300 md:text-slate-800 text-xs md:text-sm text-center md:text-left drop-shadow-sm">© {new Date().getFullYear()} Banwarilal Bhalotia College NSS Unit. All Rights Reserved.</p>
      <p className="text-gray-400 md:text-gray-200 text-xs md:text-sm text-center md:text-right drop-shadow-sm">Designed & Developed by <span className="text-blue-400 font-bold drop-shadow-md">Sovan Maity</span></p>
    </div>
  </footer>
);

// ============================================================================
// SECTION 8: MAIN HOME COMPONENT & DATA FETCHING
// Purpose: Includes safe component unmount handling to prevent memory leaks.
// ============================================================================

// Global CSS for Scrollbar and Custom Motto Animation
const GlobalStyles = () => (
  <style>{`
    body::-webkit-scrollbar { width: 8px; }
    body::-webkit-scrollbar-track { background: #f8fafc; }
    body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; border: 2px solid #f8fafc; }
    body::-webkit-scrollbar-thumb:hover { background: #94a3b8; border-color: #f1f5f9; }
    html { scroll-behavior: smooth; }
    
    * {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
    }

    @keyframes fade-in-up {
      0%   { opacity: 0; transform: translateY(20px) scale(0.98); }
      100% { opacity: 1; transform: translateY(0)    scale(1);    }
    }
    .animate-fade-in-up {
      animation: fade-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      will-change: transform, opacity;
    }

    /* Custom Animation for NSS Motto Loader */
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    .animate-motto {
      background: linear-gradient(90deg, #1e3a8a 0%, #93c5fd 50%, #1e3a8a 100%);
      background-size: 200% auto;
      color: transparent;
      -webkit-background-clip: text;
      background-clip: text;
      animation: shimmer 3s linear infinite;
    }
  `}</style>
);

export default function Home() {
  const [siteData, setSiteData] = useState(null);
  const [events, setEvents] = useState([]);
  const [committee, setCommittee] = useState([]);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'register' | null
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true; // Prevents state update if component unmounts

    const fetchAllData = async () => {
      try {
        // Fetch all data concurrently
        const [contentRes, eventsRes, committeeRes] = await Promise.all([
          supabase.from("site_content").select("*").limit(1).single(),
          supabase.from("events").select("*").order("start_date", { ascending: false }).limit(6),
          supabase.from("committee").select("*").order("id", { ascending: true })
        ]);

        if (isMounted) {
          if (contentRes.data) setSiteData(contentRes.data);
          if (eventsRes.data) setEvents(eventsRes.data);
          if (committeeRes.data) setCommittee(committeeRes.data);
        }
      } catch (err) {
        console.error("Error fetching homepage data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAllData();

    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  const finalData = siteData || {
    hero_title: "Banwarilal Bhalotia College NSS Unit",
    hero_subtitle: "Youth Power for Service",
    about_heading: "About Us",
    about_text: "Welcome to our NSS Unit.",
    about_image_url: "",
    hero_slider_urls: [],
    contact_email: "",
    contact_phone: "",
    contact_whatsapp: "",
    social_facebook: "",
    social_instagram: "",
    social_youtube: "",
  };

  return (
    <div className="font-sans text-slate-800 bg-[#faf9f6]" id="home">
      <GlobalStyles />
      <Navbar onOpenLogin={() => setAuthModal('login')} />
      <HeroSection
        title={finalData.hero_title}
        subtitle={finalData.hero_subtitle}
        sliderUrls={finalData.hero_slider_urls}
        onOpenRegister={() => setAuthModal('register')}
      />
      <RecentActivities events={events} />
      <CommitteeSection members={committee} />
      <AboutSection
        heading={finalData.about_heading}
        text={finalData.about_text}
        imageUrls={finalData.about_image_url ? finalData.about_image_url.split(',').filter(Boolean) : []}
      />

      <Footer finalData={finalData} />

      {/* Authentication Modals */}
      {authModal === 'login' && (
        <Login 
          onClose={() => setAuthModal(null)} 
          onSwitch={(mode) => setAuthModal(mode)} 
        />
      )}
      {authModal === 'register' && (
        <Register 
          onClose={() => setAuthModal(null)} 
          onSwitch={(mode) => setAuthModal(mode)} 
        />
      )}
    </div>
  );
}