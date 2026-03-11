import { API_PATHS, getStatusColor } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  IoSearch,
  IoFilter,
  IoDocumentTextOutline,
  IoEye,
  IoChevronForward,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
} from "react-icons/io5";
import { LuClock4 } from "react-icons/lu";

const KYCVerification = () => {
  const [kycData, setKycData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchuser = async () => {
    try {
      const response = await axios.get(API_PATHS.USER.ALLUSERS);
      // console.log(response.data.data);
      setKycData(response.data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchuser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="loading loading-spinner loading-xl"></div>
      </div>
    );
  }

  return (
    <div className="bg-base-200 p-6">
      {/* Header Section */}
      <div className="flex justify-between font-urbanist items-start mb-8">
        <div>
          <h1 className="text-xl font-semibold text-primary mb-2">
            User KYC verification
          </h1>
          <p className="text-gray-600">
            Review, verify, or reject user identity documents and maintain
            platform safety.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search for User"
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <IoSearch className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
          </div>
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <IoFilter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg  border border-bordergray">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center ">
              <IoDocumentTextOutline className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">
              Total KYC applications
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {kycData.length}
          </div>
          <div className="text-xs text-gray-500">
            All users who submitted KYC
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg  border border-bordergray">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <LuClock4 className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm text-gray-600">Pending verifications</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {kycData.filter((user) => user.verified === "pending").length}
          </div>
          <div className="text-xs text-gray-500">Pending admin review</div>
        </div>

        <div className="bg-white p-6 rounded-lg  border border-bordergray">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <IoCheckmarkCircleOutline className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Total verified users</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {kycData.filter((user) => user.verified === "verified").length}
          </div>
          <div className="text-xs text-gray-500">
            Successfully completed identity check
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg  border border-bordergray">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <IoCloseCircleOutline className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-sm text-gray-600">Rejected applications</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {kycData.filter((user) => user.verified === "rejected").length}
          </div>
          <div className="text-xs text-gray-500">
            Rejected due to invalid or low quality documents
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg border border-bordergray">
        <div className="flex justify-between items-center p-6 border-b border-bordergray">
          <h2 className="text-lg font-semibold text-gray-900">
            All User KYC Submissions
          </h2>
          <div className="flex gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for user"
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <IoSearch className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
            <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Recent</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User profile
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Country
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted on
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  KYC status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {kycData.map((user, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    MMD-{user._id.slice(-4).toUpperCase()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {user.firstname.slice(0, 1)}
                        {user.lastname.slice(0, 1)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {user.firstname} {user.lastname}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.number}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.country}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(user.createdAt).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(user.verified)}`}
                    >
                      {user.verified}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => navigate(`/admin/kycprofile/${user._id}`)}
                      className="flex items-center gap-2 px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      <IoEye className="w-4 h-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center px-6 py-4 border-t border-bordergray">
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 text-white text-sm font-medium">
              1
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 text-sm">
              2
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 text-sm">
              3
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 text-sm">
              4
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 text-sm">
              5
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 text-sm">
              6
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100">
              <IoChevronForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KYCVerification;
