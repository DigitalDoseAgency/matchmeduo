import TripCard from "@components/shared/TripCard";
import { API_PATHS } from "@utils/config";
import axios, { AxiosError } from "axios";
import React from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import useUserStore from "@stores/user-store.js";

const AllTrips = ({ trips }) => {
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
            onEdit={new Date(trip.departureDate) > new Date() && handleEdit}
            onDelete={new Date(trip.departureDate) > new Date() && handleDelete}
            onCompleted={new Date(trip.departureDate) < new Date() && true}
            tripRequest={
              new Date(trip.departureDate) > new Date() && handleDelete
            }
          />
        ))
      ) : (
        <p className="text-gray-600">All your trips will appear here.</p>
      )}
    </div>
  );
};

export default AllTrips;
