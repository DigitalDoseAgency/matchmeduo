import TripCard from "@components/shared/TripCard";
import React from "react";

const Past = ({ trips }) => {
  return (
    <div className="p-4">
      {trips && trips.length > 0 ? (
        trips.map((trip) => (
          <TripCard key={trip._id} trip={trip} onCompleted={true} />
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
