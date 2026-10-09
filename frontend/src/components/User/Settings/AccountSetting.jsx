import React, { useState, useEffect } from "react";
import useUserStore from "@stores/user-store";
import { API_PATHS } from "@utils/config";
import axios from "axios";
import toast from "react-hot-toast";

const AccountSetting = () => {
  const { user, updateUser, accessToken, logout } = useUserStore();
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    number: "",
    email: "",
    age: "",
    gender: "",
    country: "",
    state: "",
    shortbio: "",
    aboutme: "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deactivateLoading, setDeactivateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        firstname: user.firstname,
        lastname: user.lastname || "",
        number: user.number || "",
        email: user.email || "",
        age: user.age || "",
        gender: user.gender || "",
        country: user.country || "",
        state: user.state || "",
        shortbio: user.shortbio || "",
        aboutme: user.aboutme || "",
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      uploadProfileImage(file);
    }
  };

  const handleCoverImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      uploadCoverImage(file);
    }
  };

  const uploadProfileImage = async (file) => {
    const formData = new FormData();
    formData.append("profilephoto", file);

    try {
      const response = await axios.patch(
        API_PATHS.USER.UPDATE_PROFILE_IMAGE,
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      updateUser(response.data.data);
      toast.success(response.data.message);
    } catch (error) {
      toast.error("Failed to update profile image");
      console.log(error);
    }
  };

  const uploadCoverImage = async (file) => {
    const formData = new FormData();
    formData.append("coverImage", file);

    try {
      const response = await axios.patch(
        API_PATHS.USER.UPDATE_COVER_IMAGE,
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      updateUser(response.data.data);
      toast.success(response.data.message);
    } catch (error) {
      toast.error("Failed to update cover image");
      console.log(error);
    }
  };

  const handleUpdatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("password and confirm password  not match");
      return;
    }

    setPasswordLoading(true);
    try {
      const response = await axios.patch(
        API_PATHS.USER.UPDATE_PASSWORD,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      toast.success(response.data.message);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axios.patch(
        API_PATHS.USER.UPDATE_PROFILE,
        formData,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      updateUser(response.data.data);
      toast.success(response.data.message);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("An error occurred while updating profile");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone.",
      )
    ) {
      return;
    }

    setDeleteLoading(true);
    try {
      const response = await axios.delete(API_PATHS.USER.DELETE_ACCOUNT(user._id), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.status === 200) {
        toast.success("Account deleted successfully");
        logout();
        window.location.href = "/";
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete account");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeactivateAccount = async () => {
    if (
      !window.confirm(
        "Are you sure you want to deactivate your account? You will be logged out and cannot log back in until it is reactivated by support.",
      )
    ) {
      return;
    }

    setDeactivateLoading(true);
    try {
      const response = await axios.patch(
        API_PATHS.USER.DEACTIVATE_ACCOUNT,
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (response.status === 200) {
        toast.success("Account deactivated successfully");
        logout();
        window.location.href = "/";
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to deactivate account");
    } finally {
      setDeactivateLoading(false);
    }
  };
  return (
    <>
      {" "}
      <div className="flex-1 space-y-6">
        {/* Personal Information */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Personal Information
            </h2>
            <button
              onClick={handleSave}
              disabled={loading}
              className="btn btn-sm bg-teal-600 hover:bg-teal-700 text-white border-none"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>

          <div className="space-y-6">
            {/* Profile and Cover Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col items-center">
                <div className="avatar">
                  <div className="w-32 h-32 rounded-full ring ring-teal-500 ring-offset-2">
                    <img src={user.profilephoto} alt="Profile" />
                  </div>
                </div>
                <input
                  type="file"
                  id="profileImageInput"
                  name="profilephoto"
                  accept="image/*"
                  onChange={handleProfileImageChange}
                  className="hidden"
                />
                <button
                  onClick={() =>
                    document.getElementById("profileImageInput").click()
                  }
                  className="btn btn-sm btn-outline mt-3"
                >
                  Change Profile Picture
                </button>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-full h-32 rounded-lg overflow-hidden border-2 border-gray-300">
                  <img
                    src={
                      user?.coverImage || "https://via.placeholder.com/800x300"
                    }
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                </div>
                <input
                  type="file"
                  id="coverImageInput"
                  accept="image/*"
                  onChange={handleCoverImageChange}
                  className="hidden"
                />
                <button
                  onClick={() =>
                    document.getElementById("coverImageInput").click()
                  }
                  className="btn btn-sm btn-outline mt-3"
                >
                  Change Cover Image
                </button>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstname"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    className="input input-bordered w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    className="input input-bordered w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="number"
                    value={formData.number}
                    onChange={handleInputChange}
                    className="input input-bordered w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    min="18"
                    max="100"
                    className="input input-bordered w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="input input-bordered w-full bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="input input-bordered w-full"
                  />
                </div>
                {user?.country?.toLowerCase() === "india" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="states"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="input input-bordered w-full"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                <textarea
                  name="shortbio"
                  value={formData.shortbio}
                  onChange={handleInputChange}
                  className="textarea textarea-bordered w-full"
                  rows="2"
                  maxLength="150"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  About Me
                </label>
                <textarea
                  name="aboutme"
                  value={formData.aboutme}
                  onChange={handleInputChange}
                  className="textarea textarea-bordered w-full"
                  rows="4"
                  maxLength="500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                Change Password
              </h2>
              <p className="text-sm text-gray-500">
                Update your password regularly
              </p>
            </div>
            <button
              onClick={handleUpdatePassword}
              disabled={passwordLoading}
              className="btn btn-sm bg-teal-600 hover:bg-teal-700 text-white border-none"
            >
              {passwordLoading ? "Updating..." : "Update Password"}
            </button>
          </div>

          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                className="input input-bordered w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
                className="input input-bordered w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                className="input input-bordered w-full"
              />
            </div>
          </div>
        </div>

        {/* Deactivate Account */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Deactivate Account
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Temporarily deactivate your account. You can reactivate it later by contacting support.
          </p>

          <button
            onClick={handleDeactivateAccount}
            disabled={deactivateLoading}
            className="btn bg-orange-500 hover:bg-orange-600 text-white border-none w-full md:w-auto disabled:opacity-50"
          >
            {deactivateLoading ? "Deactivating..." : "Deactivate Account"}
          </button>
        </div>

        {/* Delete Account */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Delete Account
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Permanently delete your account your all data remove
          </p>

          <button
            onClick={handleDeleteAccount}
            disabled={deleteLoading}
            className="btn bg-red-600 hover:bg-red-700 text-white border-none w-full md:w-auto disabled:opacity-50"
          >
            {deleteLoading ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </div>
    </>
  );
};

export default AccountSetting;
