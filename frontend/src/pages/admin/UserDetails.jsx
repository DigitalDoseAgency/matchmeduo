import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import {
  FiEye,
  FiMail,
  FiPhone,
  FiCalendar,
  FiClock,
  FiEdit,
  FiTrash2,
  FiFile,
  FiDownload,
} from "react-icons/fi";
import {
  MdOutlineHandshake,
  MdLocationOn,
  MdFlight,
  MdGroups,
  MdClose,
} from "react-icons/md";
import axios from "axios";
import { API_PATHS, BASE_URL, handleDownloadFile } from "@utils/config";
import { BsGenderAmbiguous } from "react-icons/bs";
import { FaRupeeSign } from "react-icons/fa";
import { LuSquareSplitHorizontal } from "react-icons/lu";
import useAdminStore from "@stores/admin-store";
import CommunityPost from "@components/shared/CommunityPost";

const UserDetails = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("Profile Info");
  const [userData, setUserData] = useState({});
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [matchHistory, setMatchHistory] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const { accessToken } = useAdminStore();

  const stats = [
    {
      icon: FiEye,
      label: "Total trips viewed",
      value: "132",
      desc: "Trips viewed by user on either your or other profiles",
    },
    {
      icon: FiMail,
      label: "Total Enquiries Sent",
      value: "42",
      desc: "Total enquiries sent to match/nearby partners",
    },
    {
      icon: MdOutlineHandshake,
      label: "Matches Made",
      value: "7",
      desc: "Successful match connections",
    },
    {
      icon: FiClock,
      label: "Last Login",
      value: "2 days ago",
      desc: "Recent activity tracking",
    },
  ];

  const fetchUserData = async () => {
    try {
      const res = await axios.get(API_PATHS.USER.USER_BY_ID(id));
      setUserData(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  const fetchMatchHistory = async () => {
    try {
      const response = await axios.get(
        API_PATHS.TRIP.GET_TRIP_WITHREQUEST(id),
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      // console.log(response.data.data);
      setMatchHistory(response.data.data);
    } catch (error) {
      console.log(error);
      setMatchHistory([]);
    }
  };
  const fetchTripHistory = async () => {
    try {
      const responsetrip = await axios.get(
        API_PATHS.TRIP.SPECIFIC_USER_TRIP(id),
      );
      const fetchedTrips = responsetrip.data.data;
      setTrips(fetchedTrips);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCommunityPosts = async () => {
    try {
      const response = await axios.get(API_PATHS.COMMUNITY.GET_POST_USER(id));
      setCommunityPosts(response.data.data);
    } catch (error) {
      console.log(error);
      setCommunityPosts([]);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [id]);

  useEffect(() => {
    if (activeTab === "Match History") {
      fetchMatchHistory();
    }
    if (activeTab === "Trip History") {
      fetchTripHistory();
    }
    if (activeTab === "Community Posts") {
      fetchCommunityPosts();
    }
  }, [activeTab]);

  const tabs = [
    "Profile Info",
    "Match History",
    "Travel Enquiry",
    "KYC documents",
    "Community Posts",
    "Trip History",
    "Billing History",
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* {console.log(userData)} */}
      <div className="max-w-7xl mx-auto">
        {/* Header Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <img
                src={userData.profilephoto}
                alt="Profile"
                className="w-20 h-20 rounded-full"
              />
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">
                  {userData.firstname + " " + userData.lastname}
                </h1>
                <p className="text-sm text-gray-500">
                  {/* User ID: {userData.userId} */}
                </p>
                <span className="inline-block mt-2 px-3 py-1 bg-teal-100 text-teal-700 text-xs font-medium rounded-full">
                  {userData.status}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 border border-blue-500 text-blue-500 rounded hover:bg-blue-50 text-sm flex items-center gap-2">
                <FiEdit /> Edit account
              </button>
              <button className="px-4 py-2 border border-red-500 text-red-500 rounded hover:bg-red-50 text-sm flex items-center gap-2">
                <FiTrash2 /> Delete account
              </button>
            </div>
          </div>
          <div className="mt-4 space-y-1 text-sm text-gray-600">
            <p className="flex items-center gap-2">
              <FiPhone /> {userData.number}
            </p>
            <p className="flex items-center gap-2">
              <FiMail /> {userData.email}
            </p>
            <p className="flex items-center gap-2">
              <FiCalendar /> Account created:{" "}
              {new Date(userData.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <p className="flex items-center gap-2">
              <FiClock /> Last Active: {/* {userData.lastActive} */}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Icon className="text-2xl text-teal-600" />
                  <span className="text-xs text-gray-500">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-1">{stat.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Upcoming Trip */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Upcoming Trip Overview</h2>

          {trips.filter((trip) => new Date(trip.departureDate) > new Date())
            .length === 0
            ? "No Upcoming Trips"
            : trips
                .filter((trip) => new Date(trip.departureDate) > new Date())
                .map((trip) => (
                  <div key={trip._id} className="flex gap-4 items-center">
                    {/* <img
                      src="https://via.placeholder.com/120x80"
                      alt="Trip"
                      className="w-32 h-20 rounded object-cover"
                    /> */}
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">
                        {trip.tripName}
                      </h3>
                      <div className="flex gap-6 mt-2 text-sm text-gray-600">
                        <p className="flex items-center gap-1">
                          <MdLocationOn /> From: {trip.startCountry}
                        </p>
                        <p className="flex items-center gap-1">
                          <MdLocationOn /> To:{" "}
                          {trip.destinationCity +
                            " " +
                            trip.destinationState +
                            " " +
                            trip.destinationCountry}
                        </p>
                        <p className="flex items-center gap-1">
                          <FiCalendar />{" "}
                          {new Date(trip.departureDate).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </p>
                        <p className="flex items-center gap-1">
                          <MdFlight /> Transport mode: {trip.modeOfTransport}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedTrip(trip)}
                      className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 text-sm"
                    >
                      View Trip Detail
                    </button>
                  </div>
                ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b flex gap-1 px-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? "text-teal-600 border-b-2 border-teal-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "Profile Info" && (
              <div className="grid grid-cols-2 gap-6">
                {/* Personal Details */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    Personal Details
                  </h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Full Name</p>
                        <p className="text-sm font-medium">
                          {userData.firstname + " " + userData.lastname}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Mobile number</p>
                        <p className="text-sm font-medium">{userData.number}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm font-medium">{userData.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Gender</p>
                        <p className="text-sm font-medium">{userData.gender}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Location</p>
                        <p className="text-sm font-medium">
                          {userData.country}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">KYC</p>
                        <p className="text-sm font-medium">
                          {userData.verified}
                        </p>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold mt-8 mb-4">
                    App Usage Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">Joined on</p>
                      <p className="font-medium">
                        {new Date(userData.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "numeric",
                            day: "numeric",
                            year: "numeric",
                          },
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Last Active</p>
                      <p className="font-medium">-</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Sessions</p>
                      <p className="font-medium">-</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Device Type</p>
                      <p className="font-medium">-</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">App Version</p>
                      <p className="font-medium">-</p>
                    </div>
                  </div>
                </div>

                {/* General Travel Details */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    General Travel details
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500">Bio</p>
                      <p className="text-sm">{userData.shortbio}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Interests</p>
                      <div className="flex flex-wrap gap-2">
                        {!userData.interests ||
                        userData.interests.length === 0 ? (
                          <p className="text-sm">No interests added</p>
                        ) : (
                          userData.interests.map((interest, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                            >
                              {interest}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-2">
                        Languages Known
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {!userData.languages ||
                        userData.languages.length === 0 ? (
                          <p className="text-sm">No languages added</p>
                        ) : (
                          userData.languages.map((lang, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                            >
                              {lang}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "Match History" && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">Match History</h3>
                  <span className="text-sm text-gray-500">
                    {matchHistory.reduce(
                      (total, trip) => total + trip.tripRequests.length,
                      0,
                    )}{" "}
                    request
                    {matchHistory.reduce(
                      (total, trip) => total + trip.tripRequests.length,
                      0,
                    ) !== 1
                      ? "s"
                      : ""}{" "}
                    total
                  </span>
                </div>
                {matchHistory.length === 0 ? (
                  <p className="text-center py-12 text-gray-500">
                    No trip requests found for this user's trips
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Trip Name
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Date
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Location
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Requester
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Request Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {matchHistory.map((trip) =>
                          trip.tripRequests.map((request) => (
                            <tr
                              key={request._id}
                              className="border-b hover:bg-gray-50"
                            >
                              <td className="py-4 px-4">
                                <p className="text-sm font-medium text-gray-800">
                                  {trip.tripName}
                                </p>
                              </td>
                              <td className="py-4 px-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1">
                                  <FiCalendar className="text-gray-400" />
                                  {new Date(
                                    trip.departureDate,
                                  ).toLocaleDateString("en-US", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1">
                                  <MdLocationOn className="text-gray-400" />
                                  {trip.destinationCity &&
                                    trip.destinationCity + ", "}
                                  {trip.destinationCountry}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  {request.requesterId.profilephoto ? (
                                    <img
                                      src={request.requesterId.profilephoto}
                                      alt={request.requesterId.firstname}
                                      className="w-8 h-8 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-medium text-xs">
                                      {request.requesterId.firstname[0]}
                                    </div>
                                  )}
                                  <p className="text-sm font-medium text-gray-800">
                                    {request.requesterId.firstname}{" "}
                                    {request.requesterId.lastname}
                                  </p>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                                    request.status === "accepted"
                                      ? "bg-green-100 text-green-700"
                                      : request.status === "rejected"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-yellow-100 text-yellow-700"
                                  }`}
                                >
                                  {request.status}
                                </span>
                              </td>
                            </tr>
                          )),
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            {activeTab === "Travel Enquiry" && (
              <div className="text-center py-12 text-gray-500">
                <p>{activeTab} content will be displayed here</p>
              </div>
            )}
            {activeTab === "KYC documents" && (
              <div>
                <h3 className="text-lg font-semibold mb-6">KYC documents</h3>
                {!userData.passport && !userData.idDoc ? (
                  <p className="text-gray-500 text-center py-12">
                    No KYC documents uploaded
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-6">
                    {userData.passport && (
                      <div className="bg-gray-100 rounded-lg overflow-hidden">
                        <div className="h-40 bg-gray-200 flex items-center justify-center">
                          {userData.passport.endsWith(".pdf") ? (
                            <FiFile className="text-6xl text-teal-600" />
                          ) : (
                            <img
                              src={`${BASE_URL}/${userData.passport}`}
                              alt="Passport"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold text-gray-800 mb-1">
                            Passport Verification
                          </h4>
                          <p className="text-xs text-gray-500 mb-3">
                            Uploaded:{" "}
                            {userData.createdAt
                              ? new Date(userData.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "-"}
                          </p>
                          <span
                            className={`inline-block px-3 py-1 text-xs font-medium rounded mb-4 ${
                              userData.passportVerified === "verified"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {userData.passportVerified || "Pending"}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleDownloadFile(
                                  `${BASE_URL}/${userData.passport}`,
                                  "passport-document",
                                )
                              }
                              className="flex-1 btn btn-sm btn-outline border-gray-300 text-gray-700 hover:bg-gray-50"
                            >
                              <FiDownload className="mr-1" /> Download
                            </button>
                            {/* <button className="flex-1 btn btn-sm btn-outline border-red-300 text-red-600 hover:bg-red-50">
                              <FiTrash2 className="mr-1" /> Reject
                            </button> */}
                          </div>
                        </div>
                      </div>
                    )}

                    {userData.idDoc && (
                      <div className="bg-gray-100 rounded-lg overflow-hidden">
                        <div className="h-40 bg-gray-200 flex items-center justify-center">
                          {userData.idDoc.endsWith(".pdf") ? (
                            <FiFile className="text-6xl text-teal-600" />
                          ) : (
                            <img
                              src={`${BASE_URL}/${userData.idDoc}`}
                              alt="ID Document"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold text-gray-800 mb-1">
                            {userData.idType || "ID"} Verification
                          </h4>
                          <p className="text-xs text-gray-500 mb-3">
                            Uploaded:{" "}
                            {userData.createdAt
                              ? new Date(userData.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "-"}
                          </p>
                          <span
                            className={`inline-block px-3 py-1 text-xs font-medium rounded mb-4 ${
                              userData.idDocVerified === "verified"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {userData.idDocVerified || "Pending"}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleDownloadFile(
                                  `${BASE_URL}/${userData.idDoc}`,
                                  `${userData.idType || "id"}-document`,
                                )
                              }
                              className="flex-1 btn btn-sm btn-outline border-gray-300 text-gray-700 hover:bg-gray-50"
                            >
                              <FiDownload className="mr-1" /> Download
                            </button>
                            {/* <button className="flex-1 btn btn-sm btn-outline border-red-300 text-red-600 hover:bg-red-50">
                              <FiTrash2 className="mr-1" /> Reject
                            </button> */}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {activeTab === "Community Posts" && (
              <div>
                <h3 className="text-lg font-semibold mb-6">Community Posts</h3>
                {communityPosts.length === 0 ? (
                  <p className="text-center py-12 text-gray-500">
                    No community posts found
                  </p>
                ) : (
                  <div className="space-y-4">
                    {console.log(communityPosts)}
                    {communityPosts.map((post) => (
                      <CommunityPost
                        key={post._id}
                        user={{
                          avatar: post.author.profilephoto || "",
                          name: `${post.author.firstname || ""} ${post.author.lastname || ""}`,
                          location: post.location,
                        }}
                        content={post.content}
                        image={post.postImg}
                        likes={post.likes.length || 0}
                        // isFollowing={false}
                        // isFollow={false}
                        // isLiked={false}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
            {activeTab === "Trip History" && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">Trip History</h3>
                  {/* <select className="px-4 py-2 border border-gray-300 rounded text-sm">
                    <option>Recent</option>
                    <option>Oldest</option>
                  </select> */}
                </div>
                {trips.length === 0 ? (
                  <p className="text-center py-12 text-gray-500">
                    No trips found
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Created by
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            From
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            To
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Budget
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Travel dates
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Travel Partner
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Trip Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {trips.map((trip, idx) => (
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm">
                                  {trip.userId.firstname[0]}
                                  {trip.userId.lastname[0]}
                                </div>
                                <div>
                                  <p className="text-sm font-medium">
                                    {trip.userId.firstname}{" "}
                                    {trip.userId.lastname}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-sm">
                              {trip.startCountry}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              {trip.destinationCity &&
                                trip.destinationCity + ", "}

                              {trip.destinationState &&
                                trip.destinationState + ", "}

                              {trip.destinationCountry}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              ₹ {trip.budgetRange}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              {new Date(trip.departureDate).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                {trip.travelbuddy === null ? (
                                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 font-medium text-sm">
                                    -
                                  </div>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-medium text-sm">
                                      {trip.travelbuddy.firstname[0]}
                                      {trip.travelbuddy.lastname[0]}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium">
                                        {trip.travelbuddy.firstname}{" "}
                                        {trip.travelbuddy.lastname}
                                      </p>
                                      <p className="text-xs text-gray-500"></p>
                                    </div>
                                  </>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`px-3 py-1 rounded text-xs font-medium ${
                                  new Date(trip.departureDate) > new Date()
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                              >
                                {new Date(trip.departureDate) > new Date()
                                  ? "Upcoming"
                                  : "completed"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            {activeTab === "Billing History" && (
              <div className="text-center py-12 text-gray-500">
                <p>{activeTab} content will be displayed here</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trip Detail Modal */}
      {selectedTrip && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <button
              onClick={() => setSelectedTrip(null)}
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
            >
              <MdClose size={20} />
            </button>
            <h3 className="font-bold text-primary text-xl mb-4">
              {selectedTrip.tripName}
            </h3>

            {/* <div className="grid grid-cols-3 gap-4 mb-6">
              <img
                src="https://via.placeholder.com/200x150"
                alt="Trip"
                className="rounded-lg w-full h-32 object-cover"
              />
              <img
                src="https://via.placeholder.com/200x150"
                alt="Trip"
                className="rounded-lg w-full h-32 object-cover"
              />
              <img
                src="https://via.placeholder.com/200x150"
                alt="Trip"
                className="rounded-lg w-full h-32 object-cover"
              />
            </div> */}

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm">
                <MdLocationOn className="text-primary" />
                <span className="font-medium">From:</span>{" "}
                {selectedTrip.startCountry}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MdLocationOn className="text-primary" />
                <span className="font-medium">To:</span>{" "}
                {selectedTrip.destinationCity &&
                  selectedTrip.destinationCity + ", "}
                ,{" "}
                {selectedTrip.destinationState &&
                  selectedTrip.destinationState + ", "}
                {selectedTrip.destinationCountry}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FiCalendar className="text-primary" />
                <span className="font-medium">Dates:</span>{" "}
                {new Date(selectedTrip.departureDate).toLocaleDateString(
                  "en-US",
                  { month: "short", day: "numeric", year: "numeric" },
                )}{" "}
                -{" "}
                {selectedTrip.returnDate
                  ? new Date(selectedTrip.returnDate).toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric", year: "numeric" },
                    )
                  : "N/A"}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FaRupeeSign className="text-primary" />
                <span className="font-medium">Trip Budget:</span>
                {selectedTrip.budgetRange}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MdFlight className="text-primary" />
                <span className="font-medium">Mode of Transporation:</span>{" "}
                {selectedTrip.modeOfTransport}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <LuSquareSplitHorizontal className="text-primary" />
                <span className="font-medium">Budget Split:</span>{" "}
                {selectedTrip.userBudget} (self) / {selectedTrip.buddyBudget}{" "}
                (buddy)
              </div>
              {/* <div className="flex items-center gap-2 text-sm">
                <FiCalendar className="text-primary" />
                <span className="font-medium">Accommodation:</span>{" "}
                {selectedTrip.accommodation || "N/A"}
              </div> */}
              {/* <div className="flex items-center gap-2 text-sm">
                <FiCalendar className="text-primary" />
                <span className="font-medium">Work & Travel:</span>{" "}
                {selectedTrip.workTravel ? "Yes" : "No"}
              </div> */}
              <div className="flex items-center gap-2 text-sm">
                <BsGenderAmbiguous className="text-primary" />
                <span className="font-medium">Gender Preference:</span>{" "}
                {selectedTrip.travelBuddyGender}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MdGroups className="text-primary" />
                <span className="font-medium">Community Preference:</span>{" "}
                {selectedTrip.travelBuddyCommunity}
              </div>
            </div>
          </div>
          <form
            method="dialog"
            className="modal-backdrop"
            onClick={() => setSelectedTrip(null)}
          >
            <button>close</button>
          </form>
        </dialog>
      )}
    </div>
  );
};

export default UserDetails;
