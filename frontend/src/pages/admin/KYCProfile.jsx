import { API_PATHS, BASE_URL, getStatusColor } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
} from "react-icons/io5";
import {
  MdDateRange,
  MdFileDownload,
  MdOutlineEmail,
  MdPhone,
} from "react-icons/md";
import { useParams } from "react-router";

const KYCProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchUserById(id);
  });

  const fetchUserById = async (id) => {
    try {
      const response = await axios.get(API_PATHS.USER.USER_BY_ID(id));
      setUser(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const handleVerifyUser = async () => {
    try {
      const response = await axios.put(API_PATHS.USER.UPDATE_KYC(id), {
        status: "verified",
      });
      //console.log(response.data);
      setUser({ ...response.data.data });
    } catch (error) {
      console.error("Error verifying user:", error);
    }
  };

  const handleRejectUser = async () => {
    try {
      const response = await axios.put(API_PATHS.USER.UPDATE_KYC(id), {
        status: "rejected",
      });
      //console.log(response.data);
      setUser({ ...response.data.data });
    } catch (error) {
      console.error("Error rejecting user:", error);
    }
  };

  const handleDownload = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename || url.split('/').pop();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const isImageFile = (filename) => {
    if (!filename) return false;
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    return imageExtensions.some(ext => filename.toLowerCase().includes(ext));
  };

  const renderDocument = (docPath, altText) => {
    if (!docPath) {
      return (
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 rounded-lg flex items-center justify-center">
            <span className="text-2xl">📄</span>
          </div>
          <p>No {altText.toLowerCase()} uploaded</p>
        </div>
      );
    }

    const fullPath = `${BASE_URL}/${docPath}`;
    
    if (isImageFile(docPath)) {
      return (
        <img
          src={fullPath}
          alt={altText}
          className="max-h-full max-w-full object-contain rounded"
        />
      );
    } else {
      return (
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-2 bg-red-100 rounded-lg flex items-center justify-center">
            <span className="text-2xl text-red-600">📄</span>
          </div>
          <p className="text-sm text-gray-600">PDF Document</p>
          <p className="text-xs text-gray-500">{altText}</p>
        </div>
      );
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className=" loading loading-spinner loading-xl"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="space-y-2 ">
              <img
                src={user.profilephoto}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover mx-auto"
              />
              <div
                className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(user.verified)}`}
              >
                KYC {user.verified}
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-primary">
                {user.firstname + " " + user.lastname}
              </h1>
              {/* <p className="text-gray-500">User ID: {user._id}</p> */}
              <div className="mt-2 space-y-1 text-accent">
                <p className=" flex items-center">
                  <span className="mr-2">
                    <MdPhone />
                  </span>
                  {user.number}
                </p>
                <p className=" flex items-center">
                  <span className="mr-2">
                    <MdOutlineEmail />
                  </span>
                  {user.email}
                </p>
                <p className=" flex items-center">
                  <span className="mr-2">
                    <MdDateRange />
                  </span>
                  Account created:{" "}
                  {new Date(user.createdAt).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              {user.verified === "pending" && (
                <>
                  <button
                    onClick={handleVerifyUser}
                    className="bg-green-700  text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                  >
                    <span>
                      <IoCheckmarkCircleOutline size={20} />
                    </span>
                    <span>Verify User KYC</span>
                  </button>
                  <button
                    onClick={handleRejectUser}
                    className="text-red-600 border border-red-600 px-4 py-2 rounded-lg flex items-center space-x-2"
                  >
                    <span>
                      <IoCloseCircleOutline size={20} />
                    </span>
                    <span>Reject KYC</span>
                  </button>
                </>
              )}
              {user.verified === "rejected" && (
                <button
                  onClick={handleVerifyUser}
                  className="bg-green-700  text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                >
                  <span>
                    <IoCheckmarkCircleOutline size={20} />
                  </span>
                  <span>Verify User KYC</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Document Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Passport
            </h2>
            <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center mb-4">
              {renderDocument(user.passport, "Passport")}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleDownload(`${BASE_URL}/${user.passport}`, 'passport')}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
              >
                <span>
                  <MdFileDownload />
                </span>
                <span>Download</span>
              </button>
              <button className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 py-2 px-4 rounded-lg flex items-center justify-center space-x-2">
                <span>✓</span>
                <span>Approve</span>
              </button>
              <button className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 px-4 rounded-lg flex items-center justify-center space-x-2">
                <span>✕</span>
                <span>Reject</span>
              </button>
            </div>
          </div>
          {user.country === "India" && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {user.idType}
              </h2>
              <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center mb-4">
                {renderDocument(user.idDoc, user.idType)}
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() =>
                    handleDownload(
                      `${BASE_URL}/${user.idDoc}`,
                      `${user.idType}`,
                    )
                  }
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
                >
                  <span>
                    {" "}
                    <MdFileDownload />
                  </span>
                  <span>Download</span>
                </button>
                <button className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 py-2 px-4 rounded-lg flex items-center justify-center space-x-2">
                  <span>✓</span>
                  <span>Approve</span>
                </button>
                <button className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 px-4 rounded-lg flex items-center justify-center space-x-2">
                  <span>✕</span>
                  <span>Reject</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KYCProfile;
