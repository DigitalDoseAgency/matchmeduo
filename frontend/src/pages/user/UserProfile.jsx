import React, { useEffect, useState } from "react";
import { API_PATHS } from "@utils/config";
import axios from "axios";
import { useNavigate, useParams } from "react-router";
import useUserStore from "@stores/user-store";
import UpgradeModal from "@components/User/UpgradeModal";
import { useSubscription } from "../../hooks/useSubscription";
import {
  MdClose,
  MdGroups,
  MdOutlineChat,
  MdOutlineFavoriteBorder,
  MdOutlineLocationOn,
  MdOutlinePersonAdd,
  MdPerson,
  MdVerified,
} from "react-icons/md";
import { HiUserGroup, HiUsers } from "react-icons/hi";
import {
  PiAirplaneTakeoffBold,
  PiGenderIntersexBold,
  PiPathBold,
} from "react-icons/pi";
import { TbCalendarMonth, TbReceiptRupee, TbWorld } from "react-icons/tb";
import Gallery from "@components/shared/Gallery";
import CommunityPost from "@components/shared/CommunityPost";
import toast from "react-hot-toast";

const UserProfile = () => {
  const { id } = useParams();
  const { accessToken, isAuthenticated, user, updateUser } = useUserStore();
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [images, setImages] = useState([]);
  const [communityPost, setCommunityPost] = useState([]);
  const [showAllTripsModal, setShowAllTripsModal] = useState(false);
  const { isPremium } = useSubscription();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState("Premium Features");

  const fetchUserById = async (id) => {
    try {
      const response = await axios.get(API_PATHS.USER.USER_BY_ID(id));
      if (response.status === 200) {
        const data = response.data.data;
        setProfileData(data);

        setLoading(false);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (!isPremium) {
      setUpgradeFeature("Buddy Matching");
      setShowUpgradeModal(true);
      return;
    }
    try {
      const response = await axios.post(
        API_PATHS.USER_REQUEST.CREATE,
        { receiverId: id },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      toast.success(response.data.message);
    } catch {
      toast.error("Failed to update follow status");
    }
  };
  const fetchupcomingtrips = async (id) => {
    try {
      const res = await axios.get(API_PATHS.TRIP.SPECIFIC_USER_TRIP(id));
      const trips = res.data.data.filter(
        (trip) => new Date(trip.departureDate) > new Date(),
      );

      // if (isAuthenticated && user._id !== id) {
      const tripsWithRequestStatus = await Promise.all(
        trips.map(async (trip) => {
          try {
            const requestRes = await axios.get(
              API_PATHS.TRIP_REQUEST.GET_BY_TRIP(trip._id),
              { headers: { Authorization: `Bearer ${accessToken}` } },
            );
            const hasRequested = requestRes.data.data.some(
              (req) => req.requesterId._id === id,
            );
            return { ...trip, hasRequestedBuddy: hasRequested };
          } catch {
            return { ...trip, hasRequestedBuddy: false };
          }
        }),
      );
      setUpcomingTrips(tripsWithRequestStatus);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSendRequest = async (tripId) => {
    if (!isAuthenticated) {
      navigate("/auth");
    } else if (!isPremium) {
      setUpgradeFeature("Travel Requests");
      setShowUpgradeModal(true);
    } else {
      try {
        const response = await axios.post(
          API_PATHS.TRIP_REQUEST.CREATE,
          { tripId },
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );
        toast.success(response.data.message);
        if (response.data.success) {
          setUpcomingTrips((prev) =>
            prev.map((trip) =>
              trip._id === tripId ? { ...trip, hasRequestedBuddy: true } : trip,
            ),
          );
        }
      } catch (error) {
        console.log(error);
      }
    }
  };

  const isWithin5Days = (departureDate) => {
    const today = new Date();
    const departure = new Date(departureDate);
    const diffTime = departure - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays < 5;
  };

  const fetchCommunityPosts = async (id) => {
    try {
      const response = await axios.get(API_PATHS.COMMUNITY.GET_POST_USER(id));
      setCommunityPost(response.data.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch community posts");
    }
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) {
      toast.error("Please login to like a post.");
      return;
    }
    try {
      const response = await axios.post(API_PATHS.COMMUNITY.LIKE_POST(postId), {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (response.status === 200) {
        setCommunityPost((prevPosts) =>
          prevPosts.map((post) =>
            post._id === postId
              ? { ...post, likes: response.data.likes }
              : post,
          ),
        );
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to like post.");
    }
  };

  const handleFavorite = async () => {
    if (!isPremium) {
      setUpgradeFeature("Favorite Buddies");
      setShowUpgradeModal(true);
      return;
    }
    try {
      const response = await axios.patch(
        API_PATHS.USER.UPDATE_FAVOURITE_BUDDY,
        { buddyId: id },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      console.log(response);
      toast.success(response.data.message);
      updateUser(response.data.user);
    } catch (error) {
      console.log(error);
    }
  };
  const fetchGalleryImages = async (id) => {
    try {
      const res = await axios.get(API_PATHS.GALLERY.GET_GALLERY(id));
      if (res.data.gallery) setImages(res.data.gallery.images || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchUserById(id);
    fetchupcomingtrips(id);
    fetchCommunityPosts(id);
    setLoading(false);
    fetchGalleryImages(id);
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
      {/* hero section */}
      <div
        className="h-[60vh] bg-cover bg-center bg-no-repeat flex items-center justify-center"
        style={{
          backgroundImage: profileData.coverImage
            ? `url(${profileData.coverImage})`
            : "none",
          backgroundColor: profileData.coverImage ? "transparent" : "#f3f4f6",
        }}
      >
        {!profileData.coverImage && (
          <MdPerson size={120} className="text-gray-400" />
        )}
      </div>
      <div className="relative z-10 flex items-end pb-6 px-12 h-[20vh] mx-auto max-w-7xl">
        <div className="flex items-center gap-6 w-full">
          <div className="avatar -top-15">
            <div className="w-24 h-24 rounded-full ring ring-white ring-offset-2">
              <img
                src={profileData.profilephoto}
                alt="Profile"
                className="object-cover"
              />
            </div>
          </div>
          <div className="flex-1 max-w-200 mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-4xl">
                {profileData.firstname + " " + profileData.lastname}
              </h1>
              {profileData.verified && <MdVerified fill="blue" size={24} />}
            </div>
            <p className="text-sm opacity-90 max-w-md text-primary">
              {profileData.shortbio}
            </p>
          </div>
          <div className="flex gap-3">
            {isAuthenticated && user.following.includes(profileData._id) ? (
              <button className="btn btn-sm btn-outline btn-primary">
                Following
              </button>
            ) : (
              <button className="btn btn-sm btn-primary" onClick={handleFollow}>
                {" "}
                <MdOutlinePersonAdd size={20} /> Follow
              </button>
            )}
            {user?.following?.includes(profileData._id) && (
              <>
                <button
                  className="btn btn-outline btn-primary btn-sm"
                  onClick={() => {
                    if (!isPremium) {
                      setUpgradeFeature("Buddy Chat");
                      setShowUpgradeModal(true);
                    } else {
                      navigate("/chat");
                    }
                  }}
                >
                  <MdOutlineChat size={20} /> Chat
                </button>
                <button
                  className={`btn btn-circle btn-sm  ${user.favorites.includes(profileData._id) ? "btn-primary text-white" : "btn-outline btn-primary"}`}
                  onClick={handleFavorite}
                >
                  <MdOutlineFavoriteBorder />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="px-4 md:px-14 py-10 bg-base-300 font-urbanist">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="card bg-white shadow-lg font-urbanist text-primary h-full">
              <div className="card-body">
                {/* Followers & Following */}
                <div className="flex gap-4 mb-6 pb-4">
                  <div className="flex-1 text-center cursor-pointer hover:bg-base-200 rounded-lg p-3 transition-all">
                    <div className="flex items-center justify-center  text-primary gap-2 mb-1">
                      <span className="text-2xl font-bold">
                        {profileData.followers !== null &&
                          profileData?.followers?.length}
                      </span>
                      <HiUsers size={20} />
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      Followers
                    </span>
                  </div>
                  <div className="w-px bg-gray-200"></div>
                  <div className="flex-1 text-center cursor-pointer hover:bg-base-200 rounded-lg p-3 transition-all">
                    <div className="flex items-center justify-center gap-2 mb-1 text-primary">
                      <span className="text-2xl font-bold ">
                        {profileData.following !== null &&
                          profileData?.following?.length}
                      </span>
                      <HiUserGroup size={20} />
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      Following
                    </span>
                  </div>
                </div>
                <h2 className="card-title text-lg border-b-2 border-secondary pb-4 mb-4">
                  Travel Info
                </h2>

                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <PiPathBold />
                    <span className="text-sm font-medium ">Upcoming Trip</span>
                  </div>

                  {upcomingTrips.map((trip) => {
                    return (
                      <div className="badge text-primary badge-soft">
                        {trip.tripName}
                      </div>
                    );
                  })}
                </div>

                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <PiAirplaneTakeoffBold />
                    <span className="text-sm font-medium">
                      {" "}
                      Travel Interests
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profileData.interests?.length == 0 ? (
                      <div className="text-sm text-gray-500">
                        No interests added
                      </div>
                    ) : (
                      profileData.interests?.map((interest, index) => (
                        <div
                          key={index}
                          className="badge text-primary badge-soft"
                        >
                          {interest}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <TbWorld />

                    <span className="text-sm font-medium"> Languages</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profileData.languages?.map((language, index) => (
                      <div
                        key={index}
                        className="badge text-primary badge-soft"
                      >
                        {language}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="card bg-white shadow-lg ">
              <div className="card-body">
                <h2 className="card-title text-xl  text-primary">About Me</h2>
                <p className="text-accent font-semibold leading-relaxed">
                  {profileData.aboutme}
                </p>
              </div>
            </div>

            <div className="card bg-white shadow-lg ">
              <div className="card-body">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="card-title text-xl text-primary">
                    Upcoming Trips
                  </h2>
                  {upcomingTrips.length > 1 && (
                    <button
                      className="btn btn-sm btn-outline btn-primary"
                      onClick={() => setShowAllTripsModal(true)}
                    >
                      View More ({upcomingTrips.length})
                    </button>
                  )}
                </div>
                {upcomingTrips.length === 0 ? (
                  <div className="border border-bordergray rounded-2xl p-3 w-full text-center">
                    <p>You don't have any upcoming trips.</p>
                  </div>
                ) : (
                  upcomingTrips.slice(0, 1).map((trip, index) => {
                    return (
                      <div className="card text-primary" key={index}>
                        <div className="card-body p-0">
                          <h3 className="text-xl font-bold">
                            {" "}
                            {trip.tripName}
                          </h3>
                          <div className="flex flex-col md:flex-row">
                            <div className="md:w-1/3">
                              {/* <img
                                      src=""
                                      alt=""
                                      className="w-full h-full object-cover rounded-lg"
                                    /> */}
                            </div>
                            <div className="md:w-2/3 p-6">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                <div className="flex items-center gap-1">
                                  <TbWorld className="text-neutral" />
                                  <span className="font-medium text-neutral">
                                    From :
                                  </span>
                                  <span className=" font-semibold">
                                    {trip.startCity}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <MdOutlineLocationOn className="text-neutral" />
                                  <span className="font-medium  text-neutral">
                                    To :
                                  </span>
                                  <span className=" font-semibold">
                                    {trip.destinationCity}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <TbCalendarMonth className="text-neutral" />
                                  <span className="font-medium text-neutral">
                                    {" "}
                                    Dates :
                                  </span>
                                  <span className="font-semibold">
                                    {new Date(
                                      trip.departureDate,
                                    ).toLocaleDateString("en-US", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <PiAirplaneTakeoffBold className="text-neutral" />
                                  <span className="font-medium text-neutral">
                                    Transport mode :
                                  </span>
                                  <span className="font-semibold">
                                    {trip.modeOfTransport}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <PiGenderIntersexBold className="text-neutral" />
                                  <span className="font-medium text-neutral">
                                    Buddy preference :
                                  </span>
                                  <span className="font-semibold">
                                    {trip.travelBuddyGender}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <TbReceiptRupee className="text-neutral" />
                                  <span className="font-medium text-neutral">
                                    Budget :
                                  </span>
                                  <span className=" font-semibold">
                                    {trip.userBudget}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 sm:col-span-2">
                                  <MdGroups className="text-neutral" />
                                  <span className="font-medium text-neutral">
                                    Community :
                                  </span>
                                  <span className=" font-semibold">
                                    {trip.travelBuddyCommunity}
                                  </span>
                                </div>
                              </div>

                              <div className="flex justify-end items-end mb-4">
                                <button
                                  className="btn btn-outline btn-primary btn-sm"
                                  onClick={() => handleSendRequest(trip._id)}
                                  disabled={
                                    trip.hasRequestedBuddy ||
                                    isWithin5Days(trip.departureDate)
                                  }
                                >
                                  {trip.hasRequestedBuddy
                                    ? "Request Sent"
                                    : isWithin5Days(trip.departureDate)
                                      ? "Too Late"
                                      : "Send Request"}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <Gallery images={images} />
        {/* Coummunity section */}
        <div className="max-w-7xl mx-auto mt-6">
          <div className="card bg-white shadow-lg">
            <div className="card-body">
              <h2 className="card-title text-xl mb-6">Community Posts</h2>
              {communityPost.length === 0 ? (
                <div className="border border-bordergray rounded-2xl p-3 w-full text-center">
                  <p>Looks like this traveler hasn’t posted anything.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                  {communityPost.slice(0, 3).map((post, index) => (
                    <CommunityPost
                      key={index}
                      user={{
                        name: `${post.author?.firstname || profileData.firstname} ${post.author?.lastname || profileData.lastname}`,
                        avatar:
                          post.author?.profilephoto || profileData.profilephoto,
                        location: post.location || "Unknown Location",
                        verified: profileData.verified,
                      }}
                      content={post.content}
                      image={post.postImg}
                      likes={post.likes?.length || 0}
                      isFollowing={false}
                      isLiked={
                        isAuthenticated && post.likes?.includes(user?._id)
                      }
                      onLike={() => handleLike(post._id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {showAllTripsModal && (
        <div className="modal modal-open backdrop-blur-sm">
          <div className="modal-box max-w-6xl bg-white shadow-2xl rounded-2xl p-0 max-h-[90vh] overflow-hidden">
            <div className="sticky top-0 bg-gradient-to-r from-primary to-secondary p-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <span className="text-3xl">✈️</span>
                  All Upcoming Trips
                </h3>
                <p className="text-white/80 text-sm mt-1">
                  {upcomingTrips.length} trip
                  {upcomingTrips.length !== 1 ? "s" : ""} planned
                </p>
              </div>
              <button
                onClick={() => setShowAllTripsModal(false)}
                className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-none text-white"
              >
                <MdClose size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)] space-y-6">
              {upcomingTrips.map((trip, index) => (
                <div
                  className="card text-primary border-2 hover:border-primary transition-all"
                  key={index}
                >
                  <div className="card-body">
                    <h3 className="text-xl font-bold mb-4">{trip.tripName}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-1">
                        <TbWorld className="text-neutral" />
                        <span className="font-medium text-neutral">From :</span>
                        <span className="font-semibold">{trip.startCity}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MdOutlineLocationOn className="text-neutral" />
                        <span className="font-medium text-neutral">To :</span>
                        <span className="font-semibold">
                          {trip.destinationCity}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TbCalendarMonth className="text-neutral" />
                        <span className="font-medium text-neutral">
                          Dates :
                        </span>
                        <span className="font-semibold">
                          {new Date(trip.departureDate).toLocaleDateString(
                            "en-US",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <PiAirplaneTakeoffBold className="text-neutral" />
                        <span className="font-medium text-neutral">
                          Transport :
                        </span>
                        <span className="font-semibold">
                          {trip.modeOfTransport}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <PiGenderIntersexBold className="text-neutral" />
                        <span className="font-medium text-neutral">
                          Buddy :
                        </span>
                        <span className="font-semibold">
                          {trip.travelBuddyGender}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TbReceiptRupee className="text-neutral" />
                        <span className="font-medium text-neutral">
                          Budget :
                        </span>
                        <span className="font-semibold">{trip.userBudget}</span>
                      </div>
                      <div className="flex items-center gap-1 sm:col-span-2">
                        <MdGroups className="text-neutral" />
                        <span className="font-medium text-neutral">
                          Community :
                        </span>
                        <span className="font-semibold">
                          {trip.travelBuddyCommunity}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end mt-4">
                      <button
                        className="btn btn-outline btn-primary btn-sm"
                        onClick={() => handleSendRequest(trip._id)}
                        disabled={
                          trip.hasRequestedBuddy ||
                          isWithin5Days(trip.departureDate)
                        }
                      >
                        {trip.hasRequestedBuddy
                          ? "Request Sent"
                          : isWithin5Days(trip.departureDate)
                            ? "Too Late"
                            : "Send Request"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        featureName={upgradeFeature}
      />
    </>
  );
};

export default UserProfile;
