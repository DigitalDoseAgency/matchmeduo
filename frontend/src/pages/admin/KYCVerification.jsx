import { API_PATHS, getStatusColor } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  IoSearch,
  IoDocumentTextOutline,
  IoEye,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
} from "react-icons/io5";
import { LuClock4 } from "react-icons/lu";

const KYCVerification = () => {
  const [kycData, setKycData] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchuser = async () => {
    try {
      const response = await axios.get(API_PATHS.USER.ALLUSERS);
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

  const stats = [
    {
      icon: <IoDocumentTextOutline className="w-5 h-5 text-blue-600" />,
      label: "Total KYC applications",
      value: kycData.length,
      desc: "All users who  submitted KYC applications.",
    },
    {
      icon: <LuClock4 className="w-5 h-5 text-orange-600" />,
      label: "Pending verifications",
      value: kycData.filter((user) => user.verified === "pending").length,
      desc: "Awaiting admin review.",
    },
    {
      icon: <IoCheckmarkCircleOutline className="w-5 h-5 text-green-600" />,
      label: "Total verified users",
      value: kycData.filter((user) => user.verified === "verified").length,
      desc: "Successfully completed identity check. ",
    },
    {
      icon: <IoCloseCircleOutline className="w-5 h-5 text-red-600" />,
      label: "Rejected applications",
      value: kycData.filter((user) => user.verified === "rejected").length,
      desc: "Rejected  due to invalid low quality documents.",
    },
  ];

  return (
    <div className="bg-base-200 p-6">
      {/* Header Section */}
      <div className="flex justify-between font-urbanist items-start mb-8">
        <div>
          <h1 className="text-xl font-semibold text-primary mb-2">
            User KYC verification
          </h1>
          <p className="text-accent">
            Review, verify, or reject user identity documents and maintain
            platform safety.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat, idx) => {
          // const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-lg border border-base-300  flex  gap-4 px-4 py-5"
            >
              <div className="p-2 bg-base-300/50 rounded border border-secondary h-fit mt-1 flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
              <div>
                <p className="text-sm text-accent">{stat.label}</p>
                <p className=" font-bold text-primary mt-1">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-1">{stat.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg border border-base-300 ">
        <div className="flex justify-between items-center p-6 ">
          <h2 className="text-lg font-semibold text-primary font-urbanist">
            All User KYC Submissions
          </h2>
          {/* Filter */}
          <div className="flex gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for user"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <IoSearch className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="verified">Verified</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead className="bg-gray-50">
              <tr className="text-center mb-5 text-accent">
                <th className=" font-medium   ">User ID</th>
                <th className=" font-medium   ">User profile</th>
                <th className=" font-medium   ">Country</th>
                <th className=" font-medium   ">Submitted on</th>
                <th className=" font-medium   ">KYC status</th>
                <th className=" font-medium   ">Action</th>
              </tr>
            </thead>
            <tbody>
              {kycData
                .filter((u) => filter === "all" || u.verified === filter)
                .filter((u) =>
                  `${u.firstname} ${u.lastname}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
                )
                .map((user, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className=" text-sm text-neutral text-center">
                      MMD-{user._id.slice(-4).toUpperCase()}
                    </td>
                    <td className="px-6 py-4 ">
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-8 h-8 bg-base-300 rounded-full flex items-center justify-center text-primary text-sm font-medium">
                          {user.firstname.slice(0, 1)}
                          {user.lastname.slice(0, 1)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-primary">
                            {user.firstname} {user.lastname}
                          </div>
                          <div className="text-sm text-neutral">
                            {user.number}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className=" text-center text-sm text-neutral">
                      {user.country}
                    </td>
                    <td className=" text-center text-sm text-neutral">
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className=" text-center">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(user.verified)}`}
                      >
                        {user.verified}
                      </span>
                    </td>
                    <td className=" justify-items-center">
                      <button
                        onClick={() =>
                          navigate(`/admin/kycprofile/${user._id}`)
                        }
                        className="flex items-center gap-2 px-3 py-1 text-sm text-neutral border border-gray-300 rounded-lg hover:bg-gray-50"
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
      </div>
    </div>
  );
};

export default KYCVerification;
