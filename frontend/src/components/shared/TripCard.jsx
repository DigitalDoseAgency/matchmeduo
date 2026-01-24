import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { TbCalendarMonthFilled } from "react-icons/tb";

const TripCard = ({ trip, onEdit, onDelete, onCompleted }) => {
  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-8 mb-4 hover:shadow-md transition-shadow font-poppins">
      <div className="flex flex-col md:flex-row md:justify-between md:items-start">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <h4 className="font-medium text-sm text-primary pb-1.5 border-b border-bordergray">
              Route
            </h4>{" "}
            <p className="text-primary  font-semibold pt-1.5">
              {trip.tripName}
            </p>
            <p className="text-xs text-primary">
              {trip.startCountry} to {trip.destinationCountry}
            </p>
            <p className="text-xs text-primary">
              {trip.startCity} to {trip.destinationCity}
            </p>
          </div>

          <div>
            <h4 className="font-medium text-sm text-primary pb-1.5 border-b border-bordergray">
              Departure
            </h4>
            <p className=" font-semibold  pt-1.5 flex items-center gap-1">
              <TbCalendarMonthFilled className="text-accent" />
              <span className="text-primary">
                {new Date(trip.departureDate).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}{" "}
              </span>
            </p>
          </div>

          <div>
            <h4 className="font-medium text-sm text-primary pb-1.5 border-b border-bordergray">
              Return
            </h4>
            <p className=" font-semibold pt-1.5 flex items-center gap-1">
              <TbCalendarMonthFilled className="text-accent" />
              <span className="text-primary">
                {new Date(trip.returnDate).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </p>{" "}
          </div>

          <div>
            <h4 className="font-medium text-sm text-primary pb-1.5 border-b border-bordergray">
              Transport
            </h4>
            <p className="text-primary font-semibold  pt-1.5">
              {trip.modeOfTransport}
            </p>
          </div>
        </div>
        <div>
          <h4 className="font-medium text-sm text-primary pb-1.5  border-b border-bordergray">
            Buddy
          </h4>
          <button className="btn btn-accent text-white mt-1.5 mr-5">
            Find Buddy
          </button>
        </div>

        <div>
          <h4 className="font-medium text-sm text-primary pb-1.5 border-b border-bordergray">
            Actions
          </h4>
          <div className="flex gap-2 pt-1.5">
            {onEdit && (
              <button
                onClick={() => onEdit(trip)}
                className="btn btn-outline btn-info text-primary"
              >
                <FiEdit />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(trip)}
                className="btn btn-outline btn-error text-red-600"
              >
                <FiTrash2 />
              </button>
            )}
            {onCompleted && (
              <p className="text-success font-semibold">Completed</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripCard;
