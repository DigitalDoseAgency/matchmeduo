import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  FiEye,
  FiMail,
  FiPhone,
  FiCalendar,
  FiClock,
  FiTrash2,
  FiFile,
  FiDownload,
  FiToggleLeft,
  FiToggleRight,
  FiArrowLeft,
} from "react-icons/fi";
import {
  MdOutlineHandshake,
  MdLocationOn,
  MdFlight,
  MdGroups,
  MdClose,
  MdDelete,
} from "react-icons/md";
import axios from "axios";
import { API_PATHS, BASE_URL, handleDownloadFile } from "@utils/config";
import { BsGenderAmbiguous } from "react-icons/bs";
import { FaRupeeSign } from "react-icons/fa";
import { LuSquareSplitHorizontal } from "react-icons/lu";
import useAdminStore from "@stores/admin-store";
import CommunityPost from "@components/shared/CommunityPost";
import toast from "react-hot-toast";

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Profile Info");
  const [userData, setUserData] = useState({});
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [matchHistory, setMatchHistory] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [totalRequests, setTotalRequests] = useState(0);
  const [tripSort, setTripSort] = useState("Recent");
  const [billingHistory, setBillingHistory] = useState([]);
  const [billingFilter, setBillingFilter] = useState("All Plan");
  const { accessToken } = useAdminStore();

  const fetchUserData = async () => {
    try {
      const res = await axios.get(API_PATHS.USER.USER_BY_ID(id));
      setUserData(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTotalRequests = async () => {
    try {
      const res = await axios.get(API_PATHS.USER_REQUEST.GET_REQUESTS(id), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      setTotalRequests(res.data.data?.length ?? 0);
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
      console.log(responsetrip);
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

  const fetchBillingHistory = async () => {
    try {
      const res = await axios.get(
        API_PATHS.USER_SUBSCRIPTIONS.GET_BY_USER(id),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      setBillingHistory(res.data.data);
    } catch (error) {
      console.log(error);
      setBillingHistory([]);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchTripHistory();
    fetchTotalRequests();
  }, [id]);

  useEffect(() => {
    if (activeTab === "Billing History") {
      fetchBillingHistory();
    }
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
      value: totalRequests,
      desc: "Total buddy requests sent and received",
    },
    {
      icon: MdOutlineHandshake,
      label: "Matches Made",
      value:
        (userData.followers?.length ?? 0) + (userData.following?.length ?? 0),
      desc: "Total followers and following connections",
    },
    {
      icon: FiClock,
      label: "Last Login",
      value: "2 days ago",
      desc: "Recent activity tracking",
    },
  ];

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    try {
      const res = await axios.delete(API_PATHS.TRIP.DELETE(tripId), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(res.data.message || "Trip deleted successfully");
      setTrips((prev) => prev.filter((t) => t._id !== tripId));
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete trip");
    }
  };

  const handleDeleteUser = async () => {
    if (!window.confirm("Are you sure you want to delete this account?"))
      return;
    try {
      const res = await axios.delete(API_PATHS.USER.DELETE_ACCOUNT(id));
      toast.success(res.data.message || "User deleted successfully");
      navigate(-1);
    } catch (error) {
      console.log(error);
    }
  };

  const handleToggleActive = async () => {
    try {
      const res = await axios.patch(API_PATHS.USER.TOGGLE_ACTIVE(id));
      setUserData((prev) => ({ ...prev, active: res.data.active }));
      toast.success(res.data.message);
    } catch (error) {
      console.log(error);
    }
  };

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
    <div className="min-h-screen bg-base-200 p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className=" pb-2 bg-transparent flex items-center justify-center gap-2  text-primary"
        >
          <FiArrowLeft size={25} /> Back
        </button>
        {/* Header Card */}
        <div className="bg-white rounded-lg border border-base-300 p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex gap-8">
              <div className="flex flex-col items-center gap-2">
                <img
                  src={userData.profilephoto}
                  alt="Profile"
                  className="w-20 h-20 rounded-full border-2 border-info"
                />
                <span
                  className={`px-3 py-1 text-xs rounded-full ${
                    userData.verified === "verified"
                      ? "bg-accent text-white"
                      : userData.verified === "rejected"
                        ? "bg-red-700 text-white"
                        : "bg-yellow-500 text-white"
                  }`}
                >
                  {userData.verified}
                </span>
              </div>
              <div>
                <h1 className="text-2xl  text-primary font-semibold">
                  {userData.firstname + " " + userData.lastname}
                </h1>
                <p className="text-accent text-sm">
                  UserID: MMD-{userData._id?.slice(-4).toUpperCase()}
                </p>
                <div className="mt-4 space-y-1 text-sm text-accent">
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
                    <FiClock /> Last Active:
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <button
                className={`px-4 py-2 border rounded text-sm flex items-center gap-2 ${
                  userData.active
                    ? "border-yellow-500 text-yellow-500 hover:bg-yellow-50"
                    : "border-green-500 text-green-500 hover:bg-green-50"
                }`}
                onClick={handleToggleActive}
              >
                {userData.active ? <FiToggleRight /> : <FiToggleLeft />}
                {userData.active ? "Deactivate account" : "Activate account"}
              </button>
              <button
                className="px-4 py-2 border border-red-500 text-red-500 rounded hover:bg-red-50 text-sm flex items-center gap-2"
                onClick={handleDeleteUser}
              >
                <FiTrash2 /> Delete account
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-lg border border-base-300 p-3 flex  gap-4"
              >
                <div className="p-2 bg-base-300/50 rounded border border-secondary h-fit mt-1 flex items-center justify-center shrink-0">
                  <Icon className=" text-primary" />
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

        {/* Upcoming Trip */}
        <div className="bg-white rounded-lg border border-base-300 font-urbanist px-6 py-4 mb-6">
          <h2 className="text-lg text-primary font-semibold mb-4">
            Upcoming Trip Overview
          </h2>

          {trips.filter((trip) => new Date(trip.departureDate) > new Date())
            .length === 0
            ? "No Upcoming Trips"
            : trips
                .filter((trip) => new Date(trip.departureDate) > new Date())
                .map((trip) => (
                  <div
                    key={trip._id}
                    className="flex gap-4 border border-secondary items-center rounded-lg p-4 mb-4"
                  >
                    {/* <img
                      src="https://via.placeholder.com/120x80"
                      alt="Trip"
                      className="w-32 h-20 rounded object-cover"
                    /> */}
                    <div className="flex-1">
                      <h3 className="font-semibold text-accent">
                        {trip.tripName}
                      </h3>
                      <div className="flex gap-6 mt-2 text-sm text-accent">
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
                      className="px-4 py-2 bg-accent
                        text-white rounded-lg  text-sm"
                    >
                      View Trip Detail
                    </button>
                  </div>
                ))}
        </div>

        {/* Tabs */}
        <div className="flex bg-base-300 rounded-lg w-fit gap-1 p-2 mb-3">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`p-2 text-sm rounded-lg  transition-colors ${
                activeTab === tab ? " bg-white" : "text-info "
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="bg-white rounded-lg border border-base-300">
          {/* Tab Content */}
          <div className="p-6">
            {activeTab === "Profile Info" && (
              <div className="grid grid-cols-2 gap-6">
                {/* Personal Details */}
                <div>
                  <h3 className="text-lg text-primary mb-4">
                    Personal Details
                  </h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-info">Full Name</p>
                        <p className="text-sm font-medium text-accent">
                          {userData.firstname + " " + userData.lastname}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-info">Mobile number</p>
                        <p className="text-sm font-medium text-accent">
                          {userData.number}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-info">Email</p>
                        <p className="text-sm font-medium text-accent">
                          {userData.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-info">Gender</p>
                        <p className="text-sm font-medium text-accent">
                          {userData.gender}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-info">Location</p>
                        <p className="text-sm font-medium text-accent">
                          {userData.country}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-info">KYC</p>
                        <p className="text-sm font-medium text-accent">
                          {userData.verified}
                        </p>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-lg  text-primary mt-8 mb-4">
                    App Usage Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-info">Joined on</p>
                      <p className="font-medium text-accent">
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
                      <p className="text-xs text-info">Last Active</p>
                      <p className="font-medium text-accent">-</p>
                    </div>
                    <div>
                      <p className="text-xs text-info">Total Sessions</p>
                      <p className="font-medium text-accent">-</p>
                    </div>
                    <div>
                      <p className="text-xs text-info">Device Type</p>
                      <p className="font-medium text-accent">-</p>
                    </div>
                    <div>
                      <p className="text-xs text-info">App Version</p>
                      <p className="font-medium text-accent">-</p>
                    </div>
                  </div>
                </div>

                {/* General Travel Details */}
                <div>
                  <h3 className="text-lg text-primary mb-4">
                    General Travel details
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-info">Bio</p>
                      <p className="text-sm text-accent">{userData.shortbio}</p>
                    </div>
                    <div>
                      <p className="text-xs text-info mb-2">Interests</p>
                      <div className="flex flex-wrap gap-2">
                        {!userData.interests ||
                        userData.interests.length === 0 ? (
                          <p className="text-sm">No interests added</p>
                        ) : (
                          userData.interests.map((interest, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-gray-100 text-accent text-xs rounded-full"
                            >
                              {interest}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-info mb-2">Languages Known</p>
                      <div className="flex flex-wrap gap-2">
                        {!userData.languages ||
                        userData.languages.length === 0 ? (
                          <p className="text-sm">No languages added</p>
                        ) : (
                          userData.languages.map((lang, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-gray-100 text-accent text-xs rounded-full"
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
                  <h3 className="text-lg font-semibold text-primary">
                    Match History
                  </h3>
                  <span className="text-sm text-info">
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
                  <p className="text-center py-12 text-info">
                    No trip requests found for this user's trips
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="">
                          <th className="text-left py-3 px-4 text-sm font-medium ">
                            Trip Name
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium ">
                            Date
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium ">
                            Location
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium ">
                            Requester
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium ">
                            Request Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {matchHistory.map((trip) =>
                          trip.tripRequests.map((request) => (
                            <tr key={request._id} className="text-accent">
                              <td className="py-4 px-4">
                                <p className="text-sm font-medium ">
                                  {trip.tripName}
                                </p>
                              </td>
                              <td className="py-4 px-4 text-sm ">
                                <span className="flex items-center gap-1">
                                  <FiCalendar className="" />
                                  {new Date(
                                    trip.departureDate,
                                  ).toLocaleDateString("en-US", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-sm ">
                                <span className="flex items-center gap-1">
                                  <MdLocationOn className="" />
                                  {trip.destinationCity &&
                                    trip.destinationCity + ", "}
                                  {trip.destinationState +
                                    ", " +
                                    trip.destinationCountry}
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
                                    <div className="w-8 h-8 rounded-full bg-base-300 flex items-center justify-center font-medium text-xs">
                                      {request.requesterId.firstname[0]}
                                    </div>
                                  )}
                                  <p className="text-sm font-medium ">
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
              <div className="text-center py-12 text-info">
                <p>{activeTab} related B2B content will be displayed here</p>
              </div>
            )}
            {activeTab === "KYC documents" && (
              <div>
                <h3 className="text-lg font-semibold text-primary font-urbanist mb-6">
                  KYC documents
                </h3>
                {!userData.passport && !userData.idDoc ? (
                  <p className="text-accent text-center py-12">
                    No KYC documents uploaded
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-6">
                    {userData.passport && (
                      <div className="bg-gray-100 rounded-lg overflow-hidden">
                        <div className="h-40 bg-gray-200 flex items-center justify-center">
                          {userData.passport.endsWith(".pdf") ? (
                            <FiFile className="text-6xl text-accent" />
                          ) : (
                            <img
                              src={`${BASE_URL}/${userData.passport}`}
                              alt="Passport"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold text-accent mb-1">
                            Passport Verification
                          </h4>
                          <p className="text-xs text-info mb-3">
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
                              className="flex-1 btn btn-sm btn-outline border-gray-300 text-gray-700 hover:bg-base-300"
                            >
                              <FiDownload className="mr-1" /> Download
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {userData.idDoc && (
                      <div className="bg-gray-100 rounded-lg overflow-hidden">
                        <div className="h-40 bg-gray-200 flex items-center justify-center">
                          {userData.idDoc.endsWith(".pdf") ? (
                            <FiFile className="text-6xl text-accent" />
                          ) : (
                            <img
                              src={`${BASE_URL}/${userData.idDoc}`}
                              alt="ID Document"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold text-accent mb-1">
                            {userData.idType || "ID"} Verification
                          </h4>
                          <p className="text-xs text-info mb-3">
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
                              className="flex-1 btn btn-sm btn-outline border-gray-300 text-gray-700 hover:bg-base-300"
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
                  <p className="text-center py-12 text-accent">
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
                  <h3 className="text-lg font-semibold text-primary font-urbanist">
                    Trip History
                  </h3>
                  <select
                    className="p-2 border border-gray-300 rounded text-sm"
                    value={tripSort}
                    onChange={(e) => setTripSort(e.target.value)}
                  >
                    <option>Recent</option>
                    <option>Oldest</option>
                  </select>
                </div>
                {trips.length === 0 ? (
                  <p className="text-center py-12 text-accent">
                    No trips found
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-center text-sm mb-5">
                          <th className=" font-medium ">Created by</th>
                          <th className=" font-medium ">From</th>
                          <th className=" font-medium ">To</th>
                          <th className=" font-medium ">Budget</th>
                          <th className=" font-medium ">Travel dates</th>
                          <th className=" font-medium ">Travel Partner</th>
                          <th className=" font-medium ">Trip Status</th>
                          <th className=" font-medium ">Delete</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...trips]
                          .sort((a, b) =>
                            tripSort === "Recent"
                              ? new Date(b.departureDate) -
                                new Date(a.departureDate)
                              : new Date(a.departureDate) -
                                new Date(b.departureDate),
                          )
                          .map((trip, idx) => (
                            <tr key={idx}>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-base-300 flex items-center justify-center text-primary font-medium text-sm">
                                    {trip.userId.firstname[0]}
                                    {trip.userId.lastname[0]}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-accent">
                                      {trip.userId.firstname}{" "}
                                      {trip.userId.lastname}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-accent text-center text-sm">
                                {trip.startCountry}
                              </td>
                              <td className="py-4 px-4 text-sm text-center text-accent">
                                {trip.destinationCity &&
                                  trip.destinationCity + ", "}

                                {trip.destinationState &&
                                  trip.destinationState + ", "}

                                {trip.destinationCountry}
                              </td>
                              <td className="py-4 px-4 text-sm text-center text-accent">
                                ₹ {trip.budgetRange}
                              </td>
                              <td className="py-4 px-4 text-sm text-center text-accent">
                                {new Date(
                                  trip.departureDate,
                                ).toLocaleDateString("en-US", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex justify-center items-center gap-3">
                                  {trip.travelbuddy === null ? (
                                    <div className="w-8 h-8 rounded-full bg-base-300 flex items-center justify-center text-primary font-medium text-sm">
                                      -
                                    </div>
                                  ) : (
                                    <>
                                      <div className="w-10 h-10 rounded-full bg-base-300 flex items-center justify-center text-primary font-medium text-sm">
                                        {trip.travelbuddy.firstname[0]}
                                        {trip.travelbuddy.lastname[0]}
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-accent">
                                          {trip.travelbuddy.firstname}{" "}
                                          {trip.travelbuddy.lastname}
                                        </p>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </td>
                              <td className="py-4 px-4 text-center">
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
                              <td className="py-4 px-4 text-center">
                                <button
                                  onClick={() => handleDeleteTrip(trip._id)}
                                  className=" hover:text-red-600"
                                >
                                  <MdDelete />
                                </button>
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
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-primary">
                    Billing &amp; Payment History
                  </h3>
                  <select
                    className="px-3 py-1.5 border border-gray-300 rounded text-sm"
                    value={billingFilter}
                    onChange={(e) => setBillingFilter(e.target.value)}
                  >
                    <option>All Plan</option>
                    {[
                      ...new Set(
                        billingHistory
                          .map((b) => b.subscriptions?.planName)
                          .filter(Boolean),
                      ),
                    ].map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </div>
                {billingHistory.length === 0 ? (
                  <p className="text-center py-12 text-accent">
                    No billing records found
                  </p>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                        <th className="pb-3 font-medium">Date purchased</th>
                        <th className="pb-3 font-medium">Description</th>
                        <th className="pb-3 font-medium">Payment Mode</th>
                        <th className="pb-3 font-medium">Amount</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Expiry date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billingHistory
                        .filter((b) =>
                          billingFilter === "All Plan"
                            ? true
                            : b.subscriptions?.planName === billingFilter,
                        )
                        .map((bill) => (
                          <tr
                            key={bill._id}
                            className="border-b border-gray-50 text-sm text-accent"
                          >
                            <td className="py-4">
                              {new Date(bill.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </td>
                            <td className="py-4">
                              {bill.subscriptions?.planName || "-"}
                            </td>
                            <td className="py-4 capitalize">
                              {bill.paymentMethod || "-"}
                            </td>
                            <td className="py-4">Rs {bill.amount}</td>
                            <td className="py-4">
                              <span className="px-4 py-1 rounded-full text-xs font-medium bg-accent text-white capitalize">
                                {bill.status}
                              </span>
                            </td>
                            <td className="py-4">
                              {new Date(bill.endDate).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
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
