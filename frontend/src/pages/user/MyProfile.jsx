import useUserStore from "@stores/user-store";
import { API_PATHS } from "@utils/config";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  MdClose,
  MdGroups,
  MdNotificationsNone,
  MdOutlineChat,
  MdOutlineFavoriteBorder,
  MdOutlineLocationOn,
  MdOutlinePersonAdd,
  MdPerson,
  MdSettings,
  MdVerified,
} from "react-icons/md";
import {
  PiAirplaneTakeoffBold,
  PiGenderIntersexBold,
  PiPathBold,
} from "react-icons/pi";
import {
  TbCalendarMonth,
  TbEdit,
  TbReceiptRupee,
  TbWorld,
} from "react-icons/tb";
import { HiUserGroup, HiUsers } from "react-icons/hi";
import { useRef } from "react";
import { useNavigate } from "react-router";
import CommunityPost from "../../components/shared/CommunityPost";
import Gallery from "@components/shared/Gallery";
import { IoMdCheckmark } from "react-icons/io";
import toast from "react-hot-toast";

const MyProfile = () => {
  const { user, isAuthenticated, accessToken } = useUserStore();

  const [profileData, setProfileData] = useState({ ...user });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [images, setImages] = useState([]);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [previewFiles, setPreviewFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [communityPost, setCommunityPost] = useState([]);
  const [selectedTripRequests, setSelectedTripRequests] = useState([]);
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [showAllTripsModal, setShowAllTripsModal] = useState(false);
  const [showFollowModal, setShowFollowModal] = useState(false);
  const [followModalData, setFollowModalData] = useState({
    title: "",
    list: [],
  });

  const fetchupcomingtrips = async () => {
    try {
      const res = await axios.get(
        API_PATHS.TRIP.GET_TRIP_WITHREQUEST(user._id),
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      const trips = res.data.data.filter(
        (trip) => new Date(trip.departureDate) > new Date(),
      );

      setUpcomingTrips(trips);
    } catch (error) {
      console.log(error);
    }
  };

  const handleViewInvitations = async (tripRequests) => {
    setSelectedTripRequests(tripRequests);
    setShowRequestsModal(true);
  };

  const handleTripRequestStatus = async ({ triprequestId, status }) => {
    try {
      const response = await axios.patch(
        API_PATHS.TRIP_REQUEST.UPDATE_STATUS(triprequestId),
        { status: status },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      console.log(response);
      toast.success(response.data.message);
      setShowRequestsModal(false);
    } catch (error) {
      console.log(error);
      toast.error("Failed to update request status");
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await axios.get(API_PATHS.GALLERY.GET_GALLERY(user._id));

      setImages(res.data.gallery.images || []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const remaining = 6 - images.length;
    const toPreview = files.slice(0, remaining).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPreviewFiles(toPreview);
    setShowGalleryModal(true);
    e.target.value = "";
  };

  const handleUploadImages = async () => {
    if (!previewFiles.length) return;
    setUploading(true);
    const formData = new FormData();
    previewFiles.forEach(({ file }) => formData.append("images", file));
    try {
      const res = await axios.post(API_PATHS.GALLERY.ADD_IMAGE, formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success(
        `${previewFiles.length} image${previewFiles.length > 1 ? "s" : ""} added to gallery`,
      );
      setImages(res.data.data?.images || []);
      setShowGalleryModal(false);
      setPreviewFiles([]);
    } catch (error) {
      console.log(error);
      toast.error("Failed to add images");
    }
    setUploading(false);
  };

  const handleDeleteImage = async (imageUrl) => {
    try {
      const res = await axios.delete(API_PATHS.GALLERY.DELETE_IMAGE, {
        data: { imageUrl },
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setImages(res.data.data?.images || []);
      toast.success("Image deleted");
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete image");
    }
  };

  const fetchCommunityPosts = async () => {
    try {
      const response = await axios.get(
        API_PATHS.COMMUNITY.GET_POST_USER(user._id),
      );
      setCommunityPost(response.data.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch community posts");
    }
  };

  const fetchProfile = async (id) => {
    try {
      const res = await axios.get(API_PATHS.USER.USER_BY_ID(id));
      setProfileData(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  // };
  useEffect(() => {
    fetchProfile(user._id);
    fetchupcomingtrips();
    fetchCommunityPosts();
    fetchGallery();
    setLoading(false);
  }, [user]);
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
            <button
              className="btn  btn-primary btn-sm"
              onClick={() => navigate(`/userSetting`)}
            >
              <TbEdit size={20} />
              <span>Edit Profile</span>
            </button>
            <button className="btn btn-outline btn-primary btn-sm">
              <MdSettings size={18} />
            </button>
            <button className="btn btn-outline btn-primary btn-sm">
              <MdNotificationsNone size={18} />
            </button>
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
                  <div
                    className="flex-1 text-center cursor-pointer hover:bg-base-200 rounded-lg p-3 transition-all"
                    onClick={() => {
                      setFollowModalData({
                        title: "Followers",
                        list: profileData.followers || [],
                      });
                      setShowFollowModal(true);
                    }}
                  >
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
                  <div
                    className="flex-1 text-center cursor-pointer hover:bg-base-200 rounded-lg p-3 transition-all"
                    onClick={() => {
                      setFollowModalData({
                        title: "Following",
                        list: profileData.following || [],
                      });
                      setShowFollowModal(true);
                    }}
                  >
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

                  {upcomingTrips.map((trip, index) => {
                    return (
                      <div
                        className="badge text-primary badge-soft"
                        key={index}
                      >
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
                                    {trip.startCountry}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <MdOutlineLocationOn className="text-neutral" />
                                  <span className="font-medium  text-neutral">
                                    To :
                                  </span>
                                  <span className=" font-semibold">
                                    {trip.destinationState +
                                      ", " +
                                      trip.destinationCountry}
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
                                  onClick={() =>
                                    handleViewInvitations(trip.tripRequests)
                                  }
                                >
                                  View Invitations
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
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />
        <Gallery
          images={images}
          onAddImage={() => fileInputRef.current?.click()}
          onDeleteImage={handleDeleteImage}
        />
        {/* Gallery Upload Modal */}
        {showGalleryModal && (
          <div className="modal modal-open backdrop-blur-sm">
            <div className="modal-box max-w-2xl bg-white shadow-2xl rounded-2xl p-0 overflow-hidden">
              <div className="sticky top-0 bg-linear-to-r from-primary to-secondary p-5 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Add to Gallery</h3>
                <button
                  onClick={() => {
                    setShowGalleryModal(false);
                    setPreviewFiles([]);
                  }}
                  className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-none text-white"
                >
                  <MdClose size={20} />
                </button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {previewFiles.map((item, index) => (
                    <div
                      key={index}
                      className="relative aspect-square rounded-lg overflow-hidden group"
                    >
                      <img
                        src={item.preview}
                        alt={`preview-${index}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() =>
                          setPreviewFiles((prev) =>
                            prev.filter((_, i) => i !== index),
                          )
                        }
                        className="absolute top-1 right-1 btn btn-circle btn-xs bg-red-500 hover:bg-red-600 border-none text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MdClose size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setShowGalleryModal(false);
                      setPreviewFiles([]);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleUploadImages}
                    disabled={!previewFiles.length || uploading}
                  >
                    {uploading ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : null}
                    Add{" "}
                    {previewFiles.length > 0 ? `(${previewFiles.length})` : ""}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        . {/* Coummunity section */}
        <div className="max-w-7xl mx-auto mt-6">
          <div className="card bg-white shadow-lg">
            <div className="card-body">
              <h2 className="card-title text-xl mb-6">Community Posts</h2>
              {communityPost.length === 0 ? (
                <div className="border border-bordergray rounded-2xl p-3 w-full text-center">
                  <p>Looks like this traveler hasn’t posted anything.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3  gap-4 md:gap-6">
                  {communityPost.slice(0, 3).map((post, index) => (
                    <CommunityPost
                      key={index}
                      user={{
                        name: post.author.firstname + post.author.lastname,
                        avatar: post.author.profilephoto,
                        location: post.location,
                      }}
                      content={post.content}
                      image={post.postImg}
                      likes={post.likes.length}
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

      {/* All Trips Modal */}
      {showAllTripsModal && (
        <div className="modal modal-open backdrop-blur-sm">
          <div className="modal-box max-w-6xl bg-white shadow-2xl rounded-2xl p-0 max-h-[90vh] overflow-hidden">
            <div className="sticky top-0 bg-linear-to-r from-primary to-secondary p-6 flex items-center justify-between">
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
                        <span className="font-semibold">
                          {trip.startCountry}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MdOutlineLocationOn className="text-neutral" />
                        <span className="font-medium text-neutral">To :</span>
                        <span className="font-semibold">
                          {trip.destinationCity +
                            ", " +
                            trip.destinationState +
                            ", " +
                            trip.destinationCountry}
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
                        onClick={() => {
                          setShowAllTripsModal(false);
                          handleViewInvitations(trip.tripRequests);
                        }}
                      >
                        View Invitations
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Followers/Following Modal */}
      {showFollowModal && (
        <div className="modal modal-open backdrop-blur-sm">
          <div className="modal-box max-w-md bg-white shadow-2xl rounded-2xl p-0 max-h-[80vh] overflow-hidden">
            <div className="sticky top-0 bg-linear-to-r from-primary to-secondary p-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">
                {followModalData.title}
              </h3>
              <button
                onClick={() => setShowFollowModal(false)}
                className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-none text-white"
              >
                <MdClose size={20} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)] space-y-3">
              {followModalData.list.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  No {followModalData.title.toLowerCase()} yet
                </p>
              ) : (
                followModalData.list.map((person, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-base-100 cursor-pointer"
                    onClick={() => {
                      setShowFollowModal(false);
                      navigate(`/users/${person._id}`);
                    }}
                  >
                    <div className="avatar">
                      <div className="w-12 h-12 rounded-full ring ring-primary ring-offset-1">
                        <img
                          src={person.profilephoto}
                          alt={person.firstname}
                          className="object-cover"
                        />
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-primary">
                        {person.firstname} {person.lastname}
                      </p>
                      {person.shortbio && (
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">
                          {person.shortbio}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Requests Modal */}
      {showRequestsModal && (
        <div className="modal modal-open backdrop-blur-sm">
          <div className="modal-box max-w-4xl bg-white shadow-2xl rounded-2xl p-0 max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="sticky top-0 bg-linear-to-r from-primary to-secondary p-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  Trip Requests
                </h3>
                <p className="text-white/80 text-sm mt-1">
                  {selectedTripRequests.length} request
                  {selectedTripRequests.length !== 1 ? "s" : ""} received
                </p>
              </div>
              <button
                onClick={() => setShowRequestsModal(false)}
                className="btn btn-circle btn-sm bg-white/20 hover:bg-white/30 border-none text-white"
              >
                <MdClose size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {selectedTripRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="text-8xl mb-4">🧳</div>
                  <p className="text-xl text-gray-400 font-medium">
                    No requests yet
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Check back later for travel buddy requests
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedTripRequests.map((request, index) => (
                    <div
                      key={index}
                      className="group bg-linear-to-br from-base-100 to-base-200 rounded-xl p-5"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        {/* Avatar */}
                        <div className="avatar online">
                          <div className="w-16 h-16 rounded-full ring ring-primary ring-offset-2">
                            <img
                              src={request.requesterId.profilephoto}
                              alt={request.requesterId.firstname}
                              className="object-cover"
                            />
                          </div>
                        </div>

                        {/* User Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-lg text-primary truncate">
                              {request.requesterId.firstname}{" "}
                              {request.requesterId.lastname}
                            </h4>
                            {request.requesterId.verified && (
                              <MdVerified
                                className="text-blue-500 shrink-0"
                                size={18}
                              />
                            )}
                          </div>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <span>📅</span>
                            Requested on{" "}
                            {new Date(request.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto">
                          <button
                            className="btn  btn-outline btn-primary flex-1 sm:flex-none"
                            onClick={() =>
                              navigate(`/users/${request.requesterId._id}`)
                            }
                          >
                            View Profile
                          </button>
                          {request.status === "pending" && (
                            <>
                              <button
                                className="btn bg-green-700 text-white flex-1 sm:flex-none hover:bg-green-800 transition-colors duration-200"
                                onClick={() =>
                                  handleTripRequestStatus({
                                    triprequestId: request._id,
                                    status: "accepted",
                                  })
                                }
                              >
                                <IoMdCheckmark size={18} /> Accept
                              </button>
                              <button
                                className="btn bg-red-600 text-white flex-1 sm:flex-none"
                                onClick={() =>
                                  handleTripRequestStatus({
                                    triprequestId: request._id,
                                    status: "rejected",
                                  })
                                }
                              >
                                <MdClose size={18} /> Reject
                              </button>
                            </>
                          )}
                          {request.status !== "pending" && (
                            <div
                              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 ${
                                request.status === "accepted"
                                  ? "bg-green-100 text-green-800 border border-green-200"
                                  : "bg-red-100 text-red-800 border border-red-200"
                              }`}
                            >
                              {request.status === "accepted" ? (
                                <>
                                  <IoMdCheckmark
                                    size={16}
                                    className="text-green-600"
                                  />
                                  Accepted
                                </>
                              ) : (
                                <>
                                  <MdClose size={16} className="text-red-600" />
                                  Rejected
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MyProfile;
