import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { TbCalendarMonthFilled } from "react-icons/tb";

const TripCard = ({
  trip,
  onEdit,
  onDelete,
  onCompleted,
  tripRequest,
  onSelectBuddy,
}) => {
  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm p-8 mb-4 hover:shadow-md transition-shadow font-poppins">
      {console.log(trip)}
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
              {trip.destinationCity && trip.destinationCity + ", "}{" "}
              {trip.destinationState}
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
        {/* selecte buddy or final trip buddy */}
        {onCompleted && (
          <div>
            <h4 className="font-medium text-sm text-primary pb-1.5  border-b border-bordergray">
              Buddy
            </h4>
            {trip.travelbuddy === null ? (
              <div className="flex pt-1.5">
                {trip.tripRequests
                  ?.filter((req) => req.status === "accepted")
                  .map((request) => (
                    <button
                      key={request._id}
                      onClick={() =>
                        onSelectBuddy({
                          tripId: trip._id,
                          userId: request.requesterId._id,
                        })
                      }
                      className="bg-blue-100 text-blue-800 border border-blue-200 hover:bg-blue-200 px-3 py-1.5 rounded-full text-sm font-medium mb-2 mr-2 transition-all duration-200 hover:shadow-md"
                    ></button>
                  ))}
              </div>
            ) : (
              <p className="text-primary font-semibold pt-1.5">
                {trip.travelbuddy.firstname + " " + trip.travelbuddy.lastname}
              </p>
            )}
          </div>
        )}
        {tripRequest && (
          <div>
            <h4 className="font-medium text-sm text-primary pb-1.5  border-b border-bordergray">
              Buddy
            </h4>

            {trip.tripRequests.map((request, index) => {
              return (
                <div
                  key={index}
                  className={` flex items-center px-3 py-1.5 rounded-full text-sm font-medium mb-2 mr-2 transition-all duration-200 hover:shadow-md ${
                    request.status === "accepted"
                      ? "bg-green-100 text-green-800 border border-green-200 hover:bg-green-200"
                      : "bg-red-100 text-red-800 border border-red-200 hover:bg-red-200"
                  }`}
                >
                  {request.requesterId.firstname +
                    " " +
                    request.requesterId.lastname}
                </div>
              );
            })}
          </div>
        )}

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
