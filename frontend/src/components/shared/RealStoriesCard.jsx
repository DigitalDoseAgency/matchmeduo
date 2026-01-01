import React from "react";

const RealStoriesCard = ({
  name,
  location,
  avatar,
  story,
  traveledWith,
  destination,
}) => {
  return (
    <div className="card bg-white shadow-lg rounded-2xl p-6 max-w-md">
      {/* User Info */}
      <div className="flex items-center gap-3 mb-4">
        <div className="avatar">
          <div className="w-12 h-12 rounded-full">
            <img
              src={avatar}
              alt={name}
              className="rounded-full object-cover"
            />
          </div>
        </div>
        <div>
          <h3 className="font-bold text-gray-900">{name}</h3>
          <p className="text-gray-500 text-sm">{location}</p>
        </div>
      </div>

      {/* Story */}
      <blockquote className="text-gray-700 pb-4 leading-relaxed border-b">
        "{story}"
      </blockquote>

      {/* Travel Details */}
      <div className="space-y-1 text-sm mt-2">
        <p className="text-gray-600">
          <span className="text-gray-800">Traveled with :</span>{" "}
          <span className="font-semibold">{traveledWith}</span>
        </p>
        <p className="text-gray-600">
          <span className="text-gray-800">Destination :</span>{" "}
          <span className="font-semibold">{destination}</span>
        </p>
      </div>
    </div>
  );
};

export default RealStoriesCard;
