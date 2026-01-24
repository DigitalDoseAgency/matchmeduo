import axios from "axios";
import Hero from "@components/shared/Hero";
import React, { useState, useEffect } from "react";
import { API_PATHS } from "@utils/config";
import useUserStore from "@stores/user-store";
import countriesCitiesData from "@assets/countries_cities.json";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router";

const TripForm = () => {
  const { accessToken } = useUserStore();
  const navigate = useNavigate();
  const { tripId } = useParams();
  const isUpdateMode = Boolean(tripId);
  const [formData, setFormData] = useState({
    tripName: "",
    startCountry: "",
    startCity: "",
    destinationCountry: "",
    destinationCity: "",
    departureDate: "",
    returnDate: "",
    modeOfTransport: "",
    travelBuddyGender: "",
    travelBuddyCommunity: "",
    userBudget: "",
    buddyBudget: "",
    budgetRange: 50000,
  });

  const [countries] = useState(Object.keys(countriesCitiesData));
  const [startCities, setStartCities] = useState([]);
  const [destCities, setDestCities] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isUpdateMode) {
      fetchTripData();
    }
  }, [tripId]);

  const fetchTripData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_PATHS.TRIP.GET_BY_ID(tripId), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const tripData = response.data.trip;
      setFormData({
        tripName: tripData.tripName || "",
        startCountry: tripData.startCountry || "",
        startCity: tripData.startCity || "",
        destinationCountry: tripData.destinationCountry || "",
        destinationCity: tripData.destinationCity || "",
        departureDate: tripData.departureDate?.split("T")[0] || "",
        returnDate: tripData.returnDate?.split("T")[0] || "",
        modeOfTransport: tripData.modeOfTransport || "",
        travelBuddyGender: tripData.travelBuddyGender || "",
        travelBuddyCommunity: tripData.travelBuddyCommunity || "",
        userBudget: tripData.userBudget?.toString() || "",
        buddyBudget: tripData.buddyBudget?.toString() || "",
        budgetRange: tripData.budgetRange || 50000,
      });

      // Set cities based on countries
      if (tripData.startCountry) {
        setStartCities(countriesCitiesData[tripData.startCountry] || []);
      }
      if (tripData.destinationCountry) {
        setDestCities(countriesCitiesData[tripData.destinationCountry] || []);
      }
    } catch (error) {
      toast.error("Failed to fetch trip data");
      console.log(error);
      navigate("/trips");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Update cities when country changes
    if (name === "startCountry") {
      setStartCities(countriesCitiesData[value] || []);
      setFormData((prev) => ({ ...prev, startCity: "" })); // Reset city
    }
    if (name === "destinationCountry") {
      setDestCities(countriesCitiesData[value] || []);
      setFormData((prev) => ({ ...prev, destinationCity: "" })); // Reset city
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.tripName) newErrors.tripName = "Trip name is required";
    if (!formData.startCountry)
      newErrors.startCountry = "Start country is required";
    if (!formData.startCity) newErrors.startCity = "Start city is required";
    if (!formData.destinationCountry)
      newErrors.destinationCountry = "Destination country is required";
    if (!formData.destinationCity)
      newErrors.destinationCity = "Destination city is required";
    if (!formData.departureDate)
      newErrors.departureDate = "Departure date is required";
    if (!formData.returnDate) newErrors.returnDate = "Return date is required";
    if (!formData.modeOfTransport)
      newErrors.modeOfTransport = "Mode of transport is required";
    if (!formData.travelBuddyGender)
      newErrors.travelBuddyGender = "Travel buddy gender is required";
    if (!formData.travelBuddyCommunity)
      newErrors.travelBuddyCommunity = "Travel buddy community is required";
    if (!formData.userBudget) newErrors.userBudget = "Your budget is required";
    if (!formData.buddyBudget)
      newErrors.buddyBudget = "Buddy budget is required";

    if (
      formData.departureDate &&
      formData.returnDate &&
      new Date(formData.departureDate) >= new Date(formData.returnDate)
    ) {
      newErrors.returnDate = "Return date must be after departure date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);

      if (isUpdateMode) {
        const response = await axios.put(
          API_PATHS.TRIP.UPDATE,
          { formData, id: tripId },
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );
        if (response.status === 200) {
          toast.success(response.data.message);
          navigate("/myTrips");
        }
      } else {
        const response = await axios.post(API_PATHS.TRIP.CREATE, formData, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (response.status === 201) {
          toast.success(response.data.message);
          navigate("/myTrips");
        }
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          `Error ${isUpdateMode ? "updating" : "creating"} trip. Please try again.`,
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <Hero
        title={isUpdateMode ? "Update Your Trip ✈️" : "Plan Your Trip ✈️"}
        subtitle={
          isUpdateMode
            ? "Update your journey details and travel preferences."
            : "Create your perfect journey and find compatible travel companions. Get instant cost estimates and start your adventure."
        }
      >
        <div className="p-8"></div>
      </Hero>
      {/* Trip Form */}
      <div className="bg-base-300 flex justify-center items-center py-12 px-4 lg:px-8">
        <div className="bg-white p-8 card w-full  md:max-w-200">
          <h2 className="text-2xl font-semibold text-center mb-8 text-primary font-playfair">
            {isUpdateMode ? "Update Your Trip" : "Create Your Trip"}
          </h2>

          <form
            className="space-y-6 space-x-2 font-poppins"
            onSubmit={handleSubmit}
          >
            {/* Trip Name */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Trip Name
              </label>
              <input
                type="text"
                name="tripName"
                value={formData.tripName}
                onChange={handleInputChange}
                placeholder="e.g. Beach Vacation in Goa"
                className="input input-bordered w-full placeholder-info"
              />
              {errors.tripName && (
                <p className="text-red-500 text-sm mt-1">{errors.tripName}</p>
              )}
            </div>

            {/* Start Location */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Start Location
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-primary mb-1">
                    Country
                  </label>
                  <select
                    name="startCountry"
                    value={formData.startCountry}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                  >
                    <option value="" hidden>
                      Select country
                    </option>
                    {countries.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  {errors.startCountry && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.startCountry}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-primary mb-1">
                    City
                  </label>
                  <select
                    name="startCity"
                    value={formData.startCity}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                    disabled={!formData.startCountry}
                  >
                    <option value="" hidden>
                      {formData.startCountry
                        ? "Select city"
                        : "Select country first"}
                    </option>
                    {startCities.map((city) => (
                      <option value={city}>{city}</option>
                    ))}
                  </select>
                  {errors.startCity && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.startCity}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Destination */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Destination
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-primary mb-1">
                    Country
                  </label>
                  <select
                    name="destinationCountry"
                    value={formData.destinationCountry}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                  >
                    <option value="" hidden>
                      Select country
                    </option>
                    {countries.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  {errors.destinationCountry && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.destinationCountry}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-primary mb-1">
                    City
                  </label>
                  <select
                    name="destinationCity"
                    value={formData.destinationCity}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                    disabled={!formData.destinationCountry}
                  >
                    <option value="" hidden>
                      {formData.destinationCountry
                        ? "Select city"
                        : "Select country first"}
                    </option>
                    {destCities.map((city) => (
                      <option value={city}>{city}</option>
                    ))}
                  </select>
                  {errors.destinationCity && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.destinationCity}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Travel Dates */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Travel Dates
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Departure Date
                  </label>
                  <input
                    type="date"
                    name="departureDate"
                    value={formData.departureDate}
                    onChange={handleInputChange}
                    min={
                      new Date(new Date().setDate(new Date().getDate() + 1))
                        .toISOString()
                        .split("T")[0]
                    }
                    className="input input-bordered w-full"
                  />
                  {errors.departureDate && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.departureDate}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    name="returnDate"
                    value={formData.returnDate}
                    onChange={handleInputChange}
                    min={
                      formData.departureDate ||
                      new Date(new Date().setDate(new Date().getDate() + 1))
                        .toISOString()
                        .split("T")[0]
                    }
                    className="input input-bordered w-full"
                  />
                  {errors.returnDate && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.returnDate}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Mode of Transport */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Mode of Transport
              </label>
              <select
                name="modeOfTransport"
                value={formData.modeOfTransport}
                onChange={handleInputChange}
                className="select select-bordered w-full"
              >
                <option value="" hidden>
                  Select Transport Mode
                </option>
                <option value="Flight">Flight</option>
                <option value="Train">Train</option>
                <option value="Bus">Bus</option>
                <option value="Car">Car</option>
              </select>
              {errors.modeOfTransport && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.modeOfTransport}
                </p>
              )}
            </div>

            {/* Travel Buddy Preference */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Travel Buddy Preference
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Gender
                  </label>
                  <select
                    name="travelBuddyGender"
                    value={formData.travelBuddyGender}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                  >
                    <option value="" hidden>
                      Select Gender
                    </option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Any">Any</option>
                  </select>
                  {errors.travelBuddyGender && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.travelBuddyGender}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">
                    Community (Optional)
                  </label>
                  <select
                    name="travelBuddyCommunity"
                    value={formData.travelBuddyCommunity}
                    onChange={handleInputChange}
                    className="select select-bordered w-full"
                  >
                    <option value="" hidden>
                      Select your preferred Community
                    </option>
                    <option value="Adventure Seekers">Adventure Seekers</option>
                    <option value="Culture Enthusiasts">
                      Culture Enthusiasts
                    </option>
                    <option value="Food Lovers">Food Lovers</option>
                  </select>
                  {errors.travelBuddyCommunity && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.travelBuddyCommunity}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Budget Splitter */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Budget Splitter
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-primary mb-1">
                    Your payment percentage
                  </label>
                  <select
                    name="userBudget"
                    value={formData.userBudget}
                    onChange={(e) => {
                      const yourPercent = parseInt(e.target.value);
                      setFormData((prev) => ({
                        ...prev,
                        userBudget: e.target.value,
                        buddyBudget: (100 - yourPercent).toString(),
                      }));
                    }}
                    className="select select-bordered w-full"
                  >
                    <option value="0">0%</option>
                    <option value="25">25%</option>
                    <option value="50">50%</option>
                    <option value="75">75%</option>
                    <option value="100">100%</option>
                  </select>
                  {errors.userBudget && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.userBudget}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-primary mb-1">
                    Travel Buddy payment percentage
                  </label>
                  <select
                    name="buddyBudget"
                    value={formData.buddyBudget}
                    onChange={(e) => {
                      const buddyPercent = parseInt(e.target.value);
                      setFormData((prev) => ({
                        ...prev,
                        buddyBudget: e.target.value,
                        userBudget: (100 - buddyPercent).toString(),
                      }));
                    }}
                    className="select select-bordered w-full"
                  >
                    <option value="0">0%</option>
                    <option value="25">25%</option>
                    <option value="50">50%</option>
                    <option value="75">75%</option>
                    <option value="100">100%</option>
                  </select>
                  {errors.buddyBudget && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.buddyBudget}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* Budget Range */}
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Budget Range (per person)
              </label>
              <div className="px-2">
                <input
                  type="range"
                  name="budgetRange"
                  min="10000"
                  max="100000"
                  value={formData.budgetRange}
                  onChange={handleInputChange}
                  className="range range-primary w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Rs 10,000</span>
                  <span className="font-medium">
                    Rs {formData.budgetRange.toLocaleString()}
                  </span>
                  <span>Rs 100,000</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full md:w-auto md:px-8"
              >
                {loading ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : isUpdateMode ? (
                  "Update Trip"
                ) : (
                  "Create Trip"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default TripForm;
