import TripCard from "@components/shared/TripCard";
import { API_PATHS } from "@utils/config";
import axios from "axios";
import React from "react";
import toast from "react-hot-toast";
import useUserStore from "@stores/user-store";

const Past = ({ trips }) => {
  const { accessToken } = useUserStore();
  const handleselectbuddy = async ({ tripId, userId }) => {
    if (confirm(`Are you sure this your final trip buddy?`)) {
      try {
        const response = await axios.patch(
          API_PATHS.TRIP.UPDATE_BUDDY,
          { tripId, userId },
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );
        console.log(response);
        window.location.reload();
        toast.success(response.data.message);
      } catch (error) {
        toast.error(error.response?.data?.message);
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
            onCompleted={true}
            onSelectBuddy={trip.travelBuddy !== null ? handleselectbuddy : ""}
          />
        ))
      ) : (
        <p className="text-gray-600">
          Your Completed travel plans will appear here.
        </p>
      )}
    </div>
  );
};

export default Past;
