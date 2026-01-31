import React, { useEffect, useState } from "react";
import {
  MdGroups,
  MdNotificationsNone,
  MdOutlineChat,
  MdOutlineFavoriteBorder,
  MdOutlineLocationOn,
  MdOutlinePersonAdd,
  MdSettings,
  MdVerified,
} from "react-icons/md";
import CommunityPost from "../../components/shared/CommunityPost";
import {
  PiAirplaneTakeoffBold,
  PiCalendarDots,
  PiGenderIntersexBold,
  PiPathBold,
} from "react-icons/pi";
import {
  TbCalendarMonth,
  TbEdit,
  TbReceiptRupee,
  TbWorld,
} from "react-icons/tb";
import { useParams, useNavigate } from "react-router";
import useUserStore from "@stores/user-store";
import axios from "axios";
import { API_PATHS } from "@utils/config";

const TRAVEL_INFO = {
  upcomingTrip: "Bali Adventure",
  interests: [
    "Adventure",
    "Mountains",
    "Foodie",
    "Hiking",
    "Camping",
    "Road trips",
  ],
  languages: ["Hindi", "English", "Marathi"],
  availability: "November 25 - January 26",
  budget: "$500 - $800 per trip",
};

const TRIP_DATA = {
  title: "Bali Adventure",
  image:
    "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  from: "Singapore",
  to: "Bali",
  dates: "Nov 25 - Jan 25",
  transport: "Flight",
  buddyPreference: "Male",
  budget: "$500-$800",
  community: "Singaporean",
};

const GALLERY_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Sunset beach",
  },
  {
    src: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Tropical beach",
  },
  {
    src: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Beach walk",
  },
  {
    src: "https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Mountain lake",
  },
  {
    src: "https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Beach celebration",
  },
  {
    src: "https://images.unsplash.com/photo-1464822759844-d150baec013a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Mountain landscape",
  },
  {
    src: "https://images.unsplash.com/photo-1544198365-f5d60b6d8190?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Airplane view",
  },
  {
    src: "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    alt: "Group hiking",
  },
];

const COMMUNITY_POSTS = [
  {
    content:
      "Just completed an amazing trek in the Himalayas with my travel buddy from MatchMeDuo! Best decision ever 🏔️✨",
    image:
      "https://images.unsplash.com/photo-1464822759844-d150baec013a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
  },
  {
    content:
      "Found the perfect travel companion for my Tokyo trip! We split costs and had an incredible cultural experience together 🗾",
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
  },
  {
    content:
      "Shoutout to MatchMeDuo for helping me find someone who loves photography as much as I do! Our safari was unforgettable 📸🦁",
    image:
      "https://images.unsplash.com/photo-1549366021-9f761d040a94?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
  },
];

// Component: Travel Info Sidebar
const TravelInfoSidebar = ({ travelInfo, profileData }) => (
  <div className="lg:col-span-1">
    <div className="card bg-white shadow-lg font-urbanist text-primary h-full">
      <div className="card-body">
        <h2 className="card-title text-lg   border-b-2 border-secondary  pb-4 mb-4">
          Travel Info
        </h2>

        <div className="mb-3">
          <div className="flex items-center gap-2 mb-3">
            <PiPathBold />
            <span className="text-sm font-medium ">Upcoming Trip</span>
          </div>
          <div className="badge text-primary badge-soft">
            {travelInfo.upcomingTrip}
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-2 mb-3">
            <PiAirplaneTakeoffBold />
            <span className="text-sm font-medium"> Travel Interests</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {travelInfo.interests.map((interest, index) => (
              <div key={index} className="badge text-primary badge-soft">
                {interest}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-2 mb-3">
            <TbWorld />

            <span className="text-sm font-medium"> Languages</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {profileData.languages.map((language, index) => (
              <div key={index} className="badge text-primary badge-soft">
                {language}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-2 mb-3">
            <PiCalendarDots />
            <span className="text-sm font-medium"> Availability</span>
          </div>
          <div className="badge text-primary badge-soft">
            {travelInfo.availability}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <TbReceiptRupee />
            <span className="text-sm font-medium"> Budget</span>
          </div>
          <div className="badge text-primary badge-soft ">
            {travelInfo.budget}
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Component: Trip Card
const TripCard = ({ trip }) => (
  <div className="card   text-primary">
    <div className="card-body p-0">
      <h3 className="text-xl font-bold">{trip.title}</h3>
      <div className="flex flex-col md:flex-row">
        <div className="md:w-1/3">
          <img
            src={trip.image}
            alt={trip.title}
            className="w-full h-full object-cover rounded-lg"
          />
        </div>
        <div className="md:w-2/3 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-1">
              <TbWorld className="text-neutral" />
              <span className="font-medium text-neutral">From :</span>
              <span className=" font-semibold">{trip.from}</span>
            </div>
            <div className="flex items-center gap-1">
              <MdOutlineLocationOn className="text-neutral" />
              <span className="font-medium  text-neutral">To :</span>
              <span className=" font-semibold">{trip.to}</span>
            </div>
            <div className="flex items-center gap-1">
              <TbCalendarMonth className="text-neutral" />
              <span className="font-medium text-neutral"> Dates :</span>
              <span className="font-semibold">{trip.dates}</span>
            </div>
            <div className="flex items-center gap-1">
              <PiAirplaneTakeoffBold className="text-neutral" />
              <span className="font-medium text-neutral">Transport mode :</span>
              <span className="font-semibold">{trip.transport}</span>
            </div>
            <div className="flex items-center gap-1">
              <PiGenderIntersexBold className="text-neutral" />
              <span className="font-medium text-neutral">
                Buddy preference :
              </span>
              <span className="font-semibold">{trip.buddyPreference}</span>
            </div>
            <div className="flex items-center gap-1">
              <TbReceiptRupee className="text-neutral" />
              <span className="font-medium text-neutral">Budget :</span>
              <span className=" font-semibold">{trip.budget}</span>
            </div>
            <div className="flex items-center gap-1 sm:col-span-2">
              <MdGroups className="text-neutral" />
              <span className="font-medium text-neutral">Community :</span>
              <span className=" font-semibold">{trip.community}</span>
            </div>
          </div>
          <div className="flex justify-end items-end mb-4">
            <button className="btn btn-outline btn-primary btn-sm">
              View Invitations
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Component: Gallery Section
const GallerySection = ({ images }) => (
  <div className="max-w-7xl mx-auto mt-6">
    <div className="card bg-white shadow-lg">
      <div className="card-body">
        <h2 className="card-title text-xl mb-6">Gallery</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {images.map((image, index) => (
            <div key={index} className="aspect-4/3 rounded-lg overflow-hidden">
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Component: Community Posts Section
const CommunityPostsSection = ({ posts, userProfile }) => (
  <div className="max-w-7xl mx-auto mt-6">
    <div className="card bg-white shadow-lg">
      <div className="card-body">
        <h2 className="card-title text-xl mb-6">Community Posts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
          {posts.map((post, index) => (
            <CommunityPost
              key={index}
              user={{
                name: userProfile.name,
                avatar: userProfile.avatar,
                location: "@bobur_mavlonov",
                verified: userProfile.verified,
              }}
              content={post.content}
              image={post.image}
              likes={1200}
              isFollowing={false}
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);

const Profile = () => {
  const { user, isAuthenticated } = useUserStore();
  const { id } = useParams();
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user._id === id) {
      setProfileData({ ...user });
      setLoading(false);
    } else {
      fetchUserById(id);
    }
  }, []);
  const fetchUserById = async (id) => {
    try {
      axios.get(API_PATHS.USER.USER_BY_ID(id)).then((res) => {
        setProfileData(res.data.data);
        setLoading(false);
      });
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };
  const handleSendRequest = async () => {
    if (!isAuthenticated) {
      navigate("/auth");
    } else {
      console.log("Send Request");
    }
  };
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
        className="h-[60vh] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')`,
        }}
      />
      <div className="relative z-10 flex items-end pb-6 px-12 h-[20vh] mx-auto max-w-7xl">
        <div className="flex items-center gap-6 w-full">
          <div className="avatar -top-15">
            <div className="w-24 h-24 rounded-full ring ring-white ring-offset-2">
              <img
                src={profileData.avatar}
                alt="Profile"
                className="object-cover"
              />
            </div>
          </div>
          <div className="flex-1 max-w-200 mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-4xl">{profileData.fullname}</h1>
              {profileData.verified && <MdVerified fill="blue" size={24} />}
            </div>
            <p className="text-sm opacity-90 max-w-md text-primary">
              {profileData.bio}
            </p>
          </div>
          <div className="flex gap-3">
            {user && user._id === id ? (
              <>
                <button className="btn  btn-primary btn-sm">
                  <TbEdit size={20} />
                  <span>Edit Profile</span>
                </button>
                <button className="btn btn-outline btn-primary btn-sm">
                  <MdSettings size={18} />
                </button>
                <button className="btn btn-outline btn-primary btn-sm">
                  <MdNotificationsNone size={18} />
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleSendRequest}
                >
                  <MdOutlinePersonAdd size={20} /> Send request
                </button>
                <button className="btn btn-outline btn-primary btn-sm">
                  <MdOutlineChat size={20} /> Chat
                </button>
                <button className="btn btn-circle btn-sm btn-outline btn-primary">
                  <MdOutlineFavoriteBorder />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="px-14 py-10 bg-base-300 font-urbanist">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <TravelInfoSidebar
            travelInfo={TRAVEL_INFO}
            profileData={profileData}
          />

          <div className="lg:col-span-2 space-y-6">
            <div className="card bg-white shadow-lg ">
              <div className="card-body">
                <h2 className="card-title text-xl  text-primary">About Me</h2>
                <p className="text-accent font-semibold leading-relaxed">
                  Hi! I'm Sarah from Singapore. I love exploring hidden beaches,
                  local food, and meeting people who enjoy spontaneous
                  adventures. My best trips are those with laughter, photos, and
                  zero plans. Looking forward to connecting with fellow
                  travelers!
                </p>
              </div>
            </div>

            <div className="card bg-white shadow-lg ">
              <div className="card-body">
                <h2 className="card-title text-xl text-primary mb-6">
                  Upcoming Trips
                </h2>
                <TripCard trip={TRIP_DATA} />
              </div>
            </div>
          </div>
        </div>

        <GallerySection images={GALLERY_IMAGES} />
        <CommunityPostsSection
          posts={COMMUNITY_POSTS}
          userProfile={profileData}
        />
      </div>
    </>
  );
};

export default Profile;
