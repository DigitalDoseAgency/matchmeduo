import React, { useState, useEffect } from "react";
import Hero from "@components/shared/Hero";
import useUserStore from "@stores/user-store";
import { useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaPlane,
  FaTrain,
  FaBus,
  FaCar,
  FaRupeeSign,
  FaUser,
  FaUserFriends,
  FaGlobeAmericas,
} from "react-icons/fa";

const Trips = () => {
  const { isAuthenticated, user } = useUserStore();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [heroData, setHeroData] = useState({
    title: "",
    subtitle: "",
    image: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      await Promise.all([
        fetchAllTrips(),
        axios
          .get(API_PATHS.HERO_CMS.GET_BY_PAGE("trips"))
          .then((res) => setHeroData(res.data.data || {}))
          .catch(() => {}),
      ]);
    };
    init();
  }, []);

  const getTransportIcon = (transport) => {
    switch (transport?.toLowerCase()) {
      case "flight":
        return <FaPlane className="text-blue-500" />;
      case "train":
        return <FaTrain className="text-green-500" />;
      case "bus":
        return <FaBus className="text-orange-500" />;
      case "car":
        return <FaCar className="text-red-500" />;
      default:
        return <FaPlane className="text-blue-500" />;
    }
  };

  const fetchAllTrips = async () => {
    try {
      const response = await axios.get(API_PATHS.TRIP.ALLTRIP);

      setTrips(
        response.data.data.filter(
          (trip) => new Date(trip.departureDate) > new Date(),
        ),
      );
      setLoading(false);
    } catch (error) {
      toast.error("Failed to fetch trips");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Hero
        title={heroData.title || "Plan Your Trip ✈️"}
        subtitle={heroData.subtitle}
        backgroundImage={heroData.image}
      >
        <button
          className="btn shadow-none text-primary mb-20"
          onClick={() => {
            if (!isAuthenticated) navigate("/auth");
            else navigate("/trip/new");
          }}
        >
          Create Your Trip
        </button>
      </Hero>
      {/* Trips */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 font-playfair mb-4">
              Discover Amazing Trips
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Find your perfect travel companion and explore the world together
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
            </div>
          ) : trips.length === 0 ? (
            <div className="text-center py-20">
              <FaGlobeAmericas className="mx-auto text-6xl text-gray-300 mb-4" />
              <p className="text-xl text-gray-500">
                No trips available at the moment.
              </p>
              <p className="text-gray-400 mt-2">
                Be the first to create an amazing journey!
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:gap-8">
              {trips.map((trip) => (
                <div
                  key={trip._id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  <div className="p-6 lg:p-8">
                    {/* Header */}
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <FaGlobeAmericas className="text-white text-xl" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 font-playfair">
                              {trip.tripName}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                              <FaUser className="text-xs" />
                              <span>
                                Created by {trip.userId?.firstname}{" "}
                                {trip.userId?.lastname}
                              </span>
                              <span className="text-gray-300">•</span>
                              <FaGlobeAmericas className="text-xs" />
                              <span>{trip.userId?.country}</span>
                            </div>
                          </div>
                        </div>

                        {/* Trip Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                          {/* Route */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <FaMapMarkerAlt className="text-red-500" />
                              <span className="font-semibold text-gray-700">
                                Route
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">
                                {trip.startCity}
                              </span>
                              {trip.startCountry}
                            </p>
                            <div className="flex items-center gap-2 my-1">
                              <div className="w-4 h-0.5 bg-gray-300"></div>
                              <span className="text-xs text-gray-400">to</span>
                              <div className="w-4 h-0.5 bg-gray-300"></div>
                            </div>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">
                                {trip.destinationCity &&
                                  trip.destinationCity + ", "}
                              </span>
                              {trip.destinationState}, {trip.destinationCountry}
                            </p>
                          </div>

                          {/* Dates */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <FaCalendarAlt className="text-blue-500" />
                              <span className="font-semibold text-gray-700">
                                Dates
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              <span className="font-medium">Departure:</span>
                              <br />
                              {new Date(trip.departureDate).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                },
                              )}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Return:</span>
                              <br />
                              {new Date(trip.returnDate).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                },
                              )}
                            </p>
                          </div>

                          {/* Transport & Budget */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              {getTransportIcon(trip.modeOfTransport)}
                              <span className="font-semibold text-gray-700">
                                Budget
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Transport:</span>{" "}
                              {trip.modeOfTransport}
                            </p>
                            <div className="flex items-center gap-2 mb-2">
                              <FaRupeeSign className="text-green-500 text-sm" />
                              <span className="text-sm font-semibold text-gray-700">
                                {trip.budgetRange?.toLocaleString()}
                              </span>
                            </div>
                            <div className="bg-linear-to-r from-green-100 to-blue-100 rounded-lg p-2 mt-2">
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="font-medium text-green-700">
                                    You: {trip.userBudget}%
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  <span className="font-medium text-blue-700">
                                    Buddy: {trip.buddyBudget}%
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Preferences */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <FaUserFriends className="text-purple-500" />
                              <span className="font-semibold text-gray-700">
                                Preferences
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Gender:</span>{" "}
                              {trip.travelBuddyGender}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Community</span>

                              <p className="text-xs bg-blue-100 text-blue-800 w-fit mt-2 px-2 py-1 rounded-full">
                                {trip.travelBuddyCommunity}
                              </p>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="shrink-0">
                        <button
                          className="btn btn-primary px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                          onClick={() =>
                            navigate(
                              isAuthenticated
                                ? user._id === trip.userId._id
                                  ? `/myprofile`
                                  : `/users/${trip.userId?._id}`
                                : `/users/${trip.userId?._id}`,
                            )
                          }
                        >
                          <FaUser className="text-sm" />
                          View Profile
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Trips;
