import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { useNavigate, Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import { FaCamera, FaSave, FaUser, FaInfoCircle, FaMapMarkerAlt, FaLock } from "react-icons/fa";

const ProfileSettings = () => {
  const { accessToken, isAuthenticated, user, setUser } = useUserStore();
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    shortbio: "",
    country: "",
    states: ""
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const fetchProfileDetails = async () => {
    try {
      if (!user) return;
      
      // Fetch details via public profile query to load all aggregate data
      const response = await axios.get(API_PATHS.COMMUNITY_PROFILES.GET_PUBLIC(user.email));
      if (response.data.success) {
        const u = response.data.data;
        setFormData({
          firstname: u.firstname || "",
          lastname: u.lastname || "",
          shortbio: u.shortbio || "",
          country: u.country || "",
          states: u.states || ""
        });
        setPhotoPreview(u.profilephoto);
      }
    } catch (error) {
      console.error("Error loading profile settings:", error);
      toast.error("Failed to load profile details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfileDetails();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      handlePhotoUpload(file);
    }
  };

  const handlePhotoUpload = async (file) => {
    const data = new FormData();
    data.append("profilephoto", file);

    try {
      toast.loading("Uploading photo...", { id: "photo-upload" });
      const response = await axios.patch("/api/v1/users/update-profile-image", data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (response.status === 200) {
        toast.success("Profile photo updated successfully!", { id: "photo-upload" });
        if (setUser && response.data.user) {
          setUser(response.data.user);
        }
      }
    } catch (error) {
      console.error("Failed uploading photo:", error);
      toast.error("Failed to upload profile photo", { id: "photo-upload" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await axios.patch(
        API_PATHS.COMMUNITY_PROFILES.UPDATE_CUSTOM,
        formData,
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      );

      if (response.data.success) {
        toast.success("Profile settings updated successfully!");
        if (setUser && response.data.data) {
          setUser(response.data.data);
        }
        // Redirect to their public profile
        const usernameParam = response.data.data.username || user._id;
        navigate(`/profile/${usernameParam}`);
      }
    } catch (error) {
      console.error("Error updating profile settings:", error);
      toast.error("Failed to save profile settings");
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-base-300 min-h-screen py-20 px-4 flex flex-col justify-center items-center text-center">
        <div className="bg-white rounded-3xl p-10 max-w-md shadow-md border border-slate-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#236b72]/10 rounded-full flex items-center justify-center mb-6">
            <FaLock className="text-[#236b72] text-2xl" />
          </div>
          <h1 className="text-2xl font-playfair font-bold text-slate-800 mb-3">Profile Settings</h1>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Please log in to configure your display details, bio, and locations.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { redirectTo: "/account/profile" } })}
            className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl w-full py-3 font-semibold cursor-pointer"
          >
            Log In Now
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-base-300">
        <div className="loading loading-spinner loading-xl text-[#236b72]"></div>
      </div>
    );
  }

  return (
    <div className="bg-base-300 md:py-18 md:px-28 py-20 min-h-screen text-left">
      <div className="max-w-xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-playfair font-bold text-slate-800">Profile Customization</h1>
          <p className="text-slate-500 text-xs mt-1">Configure your public presentation card to build community trust.</p>
        </div>

        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Profile Photo circular zone */}
            <div className="flex flex-col items-center gap-3 pb-4">
              <div className="relative group cursor-pointer w-24 h-24">
                <img 
                  src={photoPreview || "https://i.pravatar.cc/150"} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-full object-cover border-4 border-slate-100 shadow-sm"
                />
                <label className="absolute inset-0 bg-black/45 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <FaCamera className="text-white text-lg" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoSelect} 
                    className="hidden"
                  />
                </label>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Click to select new profile photo</span>
            </div>

            {/* First Name & Last Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                  <FaUser className="text-[10px]" /> First Name
                </label>
                <input 
                  type="text" 
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. John"
                  className="input input-bordered w-full rounded-xl border-slate-200 focus:outline-none focus:border-[#236b72] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                  <FaUser className="text-[10px]" /> Last Name
                </label>
                <input 
                  type="text" 
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Doe"
                  className="input input-bordered w-full rounded-xl border-slate-200 focus:outline-none focus:border-[#236b72] text-sm"
                />
              </div>
            </div>

            {/* Country & State */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                  <FaMapMarkerAlt className="text-[10px]" /> Country
                </label>
                <input 
                  type="text" 
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. United States"
                  className="input input-bordered w-full rounded-xl border-slate-200 focus:outline-none focus:border-[#236b72] text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                  <FaMapMarkerAlt className="text-[10px]" /> State / Region
                </label>
                <input 
                  type="text" 
                  name="states"
                  value={formData.states}
                  onChange={handleInputChange}
                  placeholder="e.g. California"
                  className="input input-bordered w-full rounded-xl border-slate-200 focus:outline-none focus:border-[#236b72] text-sm"
                />
              </div>
            </div>

            {/* Short Bio */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                  <FaInfoCircle className="text-[10px]" /> Biography
                </label>
                <span className="text-[10px] text-slate-400 font-semibold">{formData.shortbio.length} / 150 chars</span>
              </div>
              <textarea 
                name="shortbio"
                maxLength={150}
                value={formData.shortbio}
                onChange={handleInputChange}
                required
                placeholder="Share a brief tagline about your travel style or business background..."
                rows={3}
                className="textarea textarea-bordered w-full rounded-xl border-slate-200 focus:outline-none focus:border-[#236b72] text-sm resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl py-3 font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                {saving ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <>
                    <FaSave /> Save Profile Customization
                  </>
                )}
              </button>
              
              <Link 
                to={user?.username ? `/profile/${user.username}` : "/myprofile"}
                className="btn bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl px-5 py-3 font-semibold text-sm"
              >
                Cancel
              </Link>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
