import React from "react";
import { useNavigate } from "react-router";
import TripCard from "../shared/TripCard";
import axios, { AxiosError } from "axios";
import { API_PATHS } from "@utils/config";
import toast from "react-hot-toast";
import useUserStore from "@stores/user-store.js";

const Upcoming = ({ trips }) => {
  const navigate = useNavigate();
  const { accessToken } = useUserStore();

  const handleEdit = (trip) => {
    navigate(`/update-trip/${trip._id}`);
  };

  const handleDelete = async (trip) => {
    if (confirm(`Are you sure you want to delete the trip?`)) {
      try {
        const response = await axios.delete(API_PATHS.TRIP.DELETE(trip._id), {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (response.status === 200) {
          toast.success("Trip deleted successfully");
          window.location.reload();
        }
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response.data.message);
        } else {
          toast.error("Something went wrong");
        }
        console.error(error);
      }
    }
  };

  return (
    <div className="p-4">
      {trips && trips.length > 0 ? (
        trips.map((trip) => (
          <TripCard
            key={trip._id}
            trip={trip}
            onEdit={handleEdit}
            onDelete={handleDelete}
            tripRequest
          />
        ))
      ) : (
        <p className="text-gray-600">
          Your upcoming travel plans will appear here.
        </p>
      )}
    </div>
  );
};

export default Upcoming;
