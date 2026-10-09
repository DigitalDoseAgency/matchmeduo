import React, { useEffect, useState } from "react";
import useUserStore from "@stores/user-store";
import { MdAddCircleOutline } from "react-icons/md";
import { Link } from "react-router";
import Upcoming from "@components/User/Upcoming";
import Past from "@components/User/Past";
import AllTrips from "@components/User/AllTrips";
import axios from "axios";
import { API_PATHS } from "@utils/config";

const MyTrips = () => {
  const { accessToken, user } = useUserStore();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const renderTabContent = () => {
    switch (activeTab) {
      case "upcoming":
        return (
          <Upcoming
            trips={trips.filter(
              (trip) => new Date(trip.departureDate) > new Date(),
            )}
          />
        );
      case "past":
        return (
          <Past
            trips={trips.filter(
              (trip) => new Date(trip.departureDate) < new Date(),
            )}
          />
        );
      case "all":
        return <AllTrips trips={trips} />;
      default:
        return (
          <Upcoming
            trips={trips.filter(
              (trip) => new Date(trip.departureDate) > new Date(),
            )}
          />
        );
    }
  };

  const fetchTrips = async () => {
    try {
      const response = await axios.get(
        API_PATHS.TRIP.GET_TRIP_WITHREQUEST(user._id),
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      setTrips(response.data.data);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching trips:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className=" loading loading-spinner loading-xl"></div>
      </div>
    );
  }
  return (
    <>
      {" "}
      {/* My trips */}
      <div className="bg-base-300 md:py-18 md:px-28 py-20 px-4">
        <div className="text-center pb-10">
          <h1 className=" md:text-4xl font-playfair font-bold mb-2 ">
            My Trips
          </h1>
          <p className="text-slate-600">
            Manage your Travel Plans and find your Travel Buddy
          </p>
        </div>
        {/* Trips List */}

        <div className="mb-8 ">
          <div className="tabs tabs-box justify-center mb-6 w-fit mx-auto bg-primary/20 ">
            <button
              className={`tab ${activeTab === "upcoming" ? "tab-active" : ""}`}
              onClick={() => setActiveTab("upcoming")}
            >
              Upcoming
            </button>
            <button
              className={`tab ${activeTab === "past" ? "tab-active" : ""}`}
              onClick={() => setActiveTab("past")}
            >
              Past
            </button>
            <button
              className={`tab ${activeTab === "all" ? "tab-active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All Trips
            </button>
          </div>
          <div className="">{renderTabContent()}</div>
        </div>

        {/* Last button */}
        <div className="flex justify-center items-center">
          <Link className="btn btn-accent text-white" to={"/trip/new"}>
            <MdAddCircleOutline />
            <span>Create New Trip </span>
          </Link>
        </div>
      </div>
    </>
  );
};

export default MyTrips;
