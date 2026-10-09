import UserCard from "@components/User/UserCard";
import Carousel from "@components/shared/Carousel";
import { RxArrowRight } from "react-icons/rx";
import { FiUsers, FiShield, FiGlobe } from "react-icons/fi";
import { HiOutlineMap, HiOutlineSparkles } from "react-icons/hi";
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";
import { CiHeart } from "react-icons/ci";
import { LuHotel, LuShare } from "react-icons/lu";
import { PiMedalLight } from "react-icons/pi";
import { GiAirplaneDeparture, GiMountainClimbing } from "react-icons/gi";
import { IoFastFoodOutline } from "react-icons/io5";
import { VscPreview } from "react-icons/vsc";
import { FaStar } from "react-icons/fa";
import Hero from "@components/shared/Hero";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import useUserStore from "@stores/user-store";
import toast from "react-hot-toast";

const Dashboard = () => {
  const { isAuthenticated, accessToken } = useUserStore();
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalTrips: 0,
    randomUsers: [],
  });
  const [destinations, setDestinations] = useState([]);
  const [heroData, setHeroData] = useState({
    title: "",
    subtitle: "",
    image: "",
  });
  const [communityPosts, setCommunityPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Personalization states
  const [personalization, setPersonalization] = useState({
    recommendedListings: [],
    recentlyViewed: [],
    trendingListings: []
  });
  const [personalizationLoading, setPersonalizationLoading] = useState(false);
  const [rewardsData, setRewardsData] = useState(null);
  const [communityWidgets, setCommunityWidgets] = useState(null);

  useEffect(() => {
    axios.get(API_PATHS.COMMUNITY_PROFILES.WIDGETS)
      .then(res => {
        if (res.data.success) {
          setCommunityWidgets(res.data.data);
        }
      })
      .catch(err => console.error("Error fetching community widgets:", err));
  }, []);



  const fetchData = async () => {
    try {
      const dashboardRes = await axios.get(API_PATHS.DASHBOARD.USER_DASHBOARD);
      const destinationsRes = await axios.get(
        API_PATHS.FEATURED_DESTINATIONS.GET,
      );
      const heroRes = await axios.get(
        API_PATHS.HERO_CMS.GET_BY_PAGE("Homepage"),
      );
      const communityRes = await axios.get(API_PATHS.COMMUNITY.GET_ALL_POSTS);
      setCommunityPosts(communityRes.data.data || []);

      setDashboardData(dashboardRes.data.data);
      setDestinations(destinationsRes.data.data || []);
      setHeroData(heroRes.data.data || {});
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch personalization data dynamically
  useEffect(() => {
    setPersonalizationLoading(true);
    const config = {};
    if (accessToken) {
      config.headers = { Authorization: `Bearer ${accessToken}` };
    }
    axios.get(API_PATHS.PERSONALIZATION, config)
      .then(res => {
        if (res.data.success) {
          setPersonalization(res.data.data);
        }
      })
      .catch(err => console.error("Error fetching personalization:", err))
      .finally(() => setPersonalizationLoading(false));
  }, [isAuthenticated, accessToken]);
  const perfectTripFeatures = [
    {
      id: 1,
      icon: <FiUsers size={52} />,
      title: "AI-Powered Matching",
      description:
        "Smart algorithms match you with travelers who share your interests, budget, and style.",
    },
    {
      id: 2,
      icon: <FiShield size={52} />,
      title: "Trust & Safety",
      description:
        "Verified profiles, trust ratings, and live guardian sharing keep you safe on every journey.",
    },
    {
      id: 3,
      icon: <FiGlobe size={52} />,
      title: "Travel Community",
      description:
        "Share posts, photos, and stories, connect with other travelers, and join travel challenges.",
    },
  ];
  const howItWorksSteps = [
    {
      id: 1,
      title: "Plan your trip",
      description:
        "Choose your destination, dates, budget, and travel preferences to create your perfect trip.",
      icon: <HiOutlineMap className="w-6 h-6 text-white" />,
    },
    {
      id: 2,
      title: "Discover Travel buddies",
      description:
        "Get AI-powered suggestions and use filters to find travelers with matching interests and vibes.",
      icon: <HiOutlineMagnifyingGlass className="w-6 h-6 text-white" />,
    },
    {
      id: 3,
      title: "Connect & Chat",
      description:
        "Wave at potential buddies, send invites, and chat to kick off your journey together.",
      icon: <HiOutlineChatBubbleLeftRight className="w-6 h-6 text-white" />,
    },
    {
      id: 4,
      title: "Travel & Create Memories",
      description:
        "Embark on your journey together, document experiences in your trip journal, and share stories.",
      icon: <HiOutlineSparkles className="w-6 h-6 text-white" />,
    },
  ];

  const communitypost = [
    {
      name: "Bobur",
      handle: "@bobur_mavlonov",
      text: "Just completed an amazing trek in the Himalayas with my travel buddy from MatchMeDuo! Best decision ever 🏔️",
      time: "10:15 PM · Sept 18, 2025",
    },
    {
      name: "John Doe",
      handle: "@john_123",
      text: "Found the perfect travel companion for my Tokyo trip! We split costs and had an incredible cultural experience together 🇯🇵",
      time: "10:15 PM · Sept 18, 2025",
    },
    {
      name: "Sanya",
      handle: "@sanya_patel",
      text: "Shoutout to MatchMeDuo for helping me find someone who loves photography as much as I do! Our safari was unforgettable 📸",
      time: "10:15 PM · Sept 18, 2025",
    },
  ];
  const deals = [
    {
      title: "Hotel Deals",
      desc: "Local restaurants and authentic dining experience",
      icon: <LuHotel />,
    },
    {
      title: "Travel Deals",
      desc: "Complete vacation packages with flights, hotels, and activities",
      icon: <GiAirplaneDeparture />,
    },
    {
      title: "Activities",
      desc: "Adventure tours, cultural experiences, and guided activities",
      icon: <GiMountainClimbing />,
    },
    {
      title: "Food & Dining",
      desc: "Local restaurants and authentic dining experience",
      icon: <IoFastFoodOutline />,
    },
  ];
  const testimonials = [
    {
      id: 1,
      name: "Sarah Johnson",
      location: "New York, USA",
      rating: 5,
      text: "Found my perfect travel buddy for a 2-week Europe trip! We had similar budgets and interests. Best travel experience ever!",
      avatar: "https://i.pravatar.cc/150?u=sarah",
    },
    {
      id: 2,
      name: "Mike Chen",
      location: "Toronto, Canada",
      rating: 5,
      text: "MatchMeDuo helped me find someone who loves hiking as much as I do. We explored the Swiss Alps together - unforgettable!",
      avatar: "https://i.pravatar.cc/150?u=mike",
    },
    {
      id: 3,
      name: "Emma Rodriguez",
      location: "Barcelona, Spain",
      rating: 4,
      text: "Great platform for solo female travelers. Found a trustworthy companion for my Southeast Asia adventure.",
      avatar: "https://i.pravatar.cc/150?u=emma",
    },
    {
      id: 4,
      name: "Emma Rodriguez",
      location: "Barcelona, Spain",
      rating: 4,
      text: "Great platform for solo female travelers. Found a trustworthy companion for my Southeast Asia adventure.",
      avatar: "https://i.pravatar.cc/150?u=emma",
    },
    {
      id: 5,
      name: "Emma Rodriguez",
      location: "Barcelona, Spain",
      rating: 4,
      text: "Great platform for solo female travelers. Found a trustworthy companion for my Southeast Asia adventure.",
      avatar: "https://i.pravatar.cc/150?u=emma",
    },
  ];
  const faqs = [
    {
      question: "Who can use MatchMeDuo?",
      answer:
        "Anyone aged 18+ who loves traveling—solo travelers, students, professionals, backpackers, women travelers, and digital nomads.",
    },
    {
      question: "Does MatchMeDuo guarantee safe travel partners?",
      answer:
        "While we provide tools and verification processes to enhance safety, users are encouraged to follow our safety guidelines and use their best judgment when meeting new people.",
    },
    {
      question: "How does MatchMeDuo ensure safety?",
      answer:
        "We use a combination of profile verification, community reporting, and secure messaging to maintain a trustworthy environment.",
    },
    {
      question: "How do I find a travel buddy on MatchMeDuo?",
      answer:
        "Simply create a profile, list your upcoming trips or interests, and use our matching algorithm to find compatible travelers heading your way.",
    },
    {
      question: "Is MatchMeDuo a dating app?",
      answer:
        "No, MatchMeDuo is specifically designed for finding travel companions and building a community of explorers, not for romantic dating.",
    },
    {
      question: "Can I upgrade my plan later?",
      answer:
        "Yes, you can upgrade your subscription plan at any time through your account settings to access premium features.",
    },
  ];
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className=" loading loading-spinner loading-xl"></div>
      </div>
    );
  }
  return (
    <>
      {/* Hero Content */}
      <Hero
        title={heroData.title || "Find Your Perfect Travel Companion"}
        subtitle={heroData.subtitle}
        backgroundImage={heroData.image}
      >
        <button
          className="btn font-urbanist"
          onClick={() => navigate("/discover")}
        >
          Find Travel Buddy
        </button>

        <div className="grid grid-cols-3 md:gap-12 mb-20 mt-10 font-urbanist">
          <div className="flex flex-col">
            <span className="text-3xl  italic">
              {dashboardData.totalUsers}+
            </span>
            <span className="text-gray-300">Active Users</span>
          </div>
          <div className="flex flex-col">
            <span className="text-3xl italic">100 +</span>
            <span className="text-gray-300">Countries</span>
          </div>
          <div className="flex flex-col">
            <span className="text-3xl italic">
              {dashboardData.totalTrips} +
            </span>
            <span className="text-gray-300">Trips Completed</span>
          </div>
        </div>
      </Hero>



      {/* Discover travel buddies */}
      <div className="bg-base-300 md:py-18 md:px-28 py-18 px-4">
        <div className="text-center">
          <div className="md:flex items-center justify-between max-w-4xl mx-auto">
            <div className="text-center pb-4">
              <h1 className="font-playfair text-primary text-2xl md:text-4xl font-bold md:mb-4">
                Discover Travel Buddies
              </h1>
              <p className="font-urbanist text-accent ">
                Connect with verified travelers from around the world who share
                your passion for exploration
              </p>
            </div>
            <div className="mb-10">
              <button
                className="btn bg-white text-primary md:ml-8"
                onClick={() => navigate("/discover")}
              >
                View more{" "}
                <span>
                  <RxArrowRight />
                </span>
              </button>
            </div>
          </div>
        </div>
        {/* Desktop view */}
        <div className="hidden md:flex justify-center items-center gap-6">
          {dashboardData.randomUsers.map((user) => (
            <div key={user._id} className="w-75">
              <UserCard users={user} className="h-full" />
            </div>
          ))}
        </div>
        {/* Mobile view - carousel */}
        <div className="md:hidden px-4">
          <div className="overflow-x-auto">
            <div className="flex gap-4 pb-4">
              {dashboardData.randomUsers.map((user) => (
                <div key={user._id} className="shrink-0 w-72">
                  <UserCard users={user} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Email Alert Form */}
        <div className="md:hidden flex justify-center mt-12">
          <div className="bg-white rounded-2xl p-8   max-w-md w-full mx-4">
            <div className="text-center mb-6 font-playfair">
              <h3 className="text-xl font-bold text-primary mb-2">
                Never Miss a Perfect Match
              </h3>
              <p className="text-accent text-sm">
                Get instant alerts when like-minded travelers join MatchMeDuo.
              </p>
            </div>

            <div className="space-y-4">
              <input
                type="email"
                placeholder="Enter your email for travel buddy alerts"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm bg-base-300 text-primary"
              />
              <button className="w-full bg-accent text-white py-3 rounded-lg font-medium hover:bg-teal-700 transition-colors">
                Set Alerts
              </button>
            </div>

            <p className="text-center text-xs text-gray-500 mt-4">
              We'll only notify you about highly compatible matches. Unsubscribe
              anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Community Gamification Widgets */}
      {communityWidgets && (
        <div className="bg-slate-100 py-14 px-4 border-t border-b border-slate-200/50 text-left">
          <div className="max-w-6xl mx-auto">
            <div className="text-center pb-8">
              <h2 className="font-playfair text-[#236b72] text-2xl md:text-3xl font-bold">Rising Community Stars</h2>
              <p className="font-urbanist text-accent text-sm mt-1">Connect with our most active reviewers, explorers, and ambassadors.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Trending Reviewers */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200/60 flex items-center gap-2">
                  📝 Trending Reviewers
                </h3>
                <div className="space-y-4">
                  {communityWidgets.trendingReviewers?.map((u) => (
                    <div key={u.userId} className="flex items-center justify-between">
                      <Link to={`/profile/${u.username}`} className="flex items-center gap-3 cursor-pointer">
                        <img src={u.profilephoto} alt={u.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                        <div>
                          <span className="font-bold text-slate-800 text-xs hover:text-[#236b72] hover:underline block">{u.name}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">⭐ {u.score} rep</span>
                        </div>
                      </Link>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                        {u.count} reviews
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rising Explorers */}
              <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200/60 flex items-center gap-2">
                  👁️ Rising Explorers
                </h3>
                <div className="space-y-4">
                  {communityWidgets.risingExplorers?.map((u) => (
                    <div key={u.userId} className="flex items-center justify-between">
                      <Link to={`/profile/${u.username}`} className="flex items-center gap-3 cursor-pointer">
                        <img src={u.profilephoto} alt={u.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                        <div>
                          <span className="font-bold text-slate-800 text-xs hover:text-[#236b72] hover:underline block">{u.name}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">⭐ {u.score} rep</span>
                        </div>
                      </Link>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                        {u.count} views
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Ambassadors */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 pb-2 border-b border-slate-200/60 flex items-center gap-2">
                  🤝 Top Ambassadors
                </h3>
                <div className="space-y-4">
                  {communityWidgets.topAmbassadors?.map((u) => (
                    <div key={u.userId} className="flex items-center justify-between">
                      <Link to={`/profile/${u.username}`} className="flex items-center gap-3 cursor-pointer">
                        <img src={u.profilephoto} alt={u.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                        <div>
                          <span className="font-bold text-slate-800 text-xs hover:text-[#236b72] hover:underline block">{u.name}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">⭐ {u.score} rep</span>
                        </div>
                      </Link>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                        {u.count} refs
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Need for perfect trip */}
      <div className="md:py-18 md:px-28 py-16 px-10">
        <div className="text-center pb-10">
          <h1 className="text-primary text-2xl md:text-4xl font-playfair font-bold mb-6 ">
            Everything You Need for the Perfect Trip
          </h1>
          <p className="text-accent hidden md:block">
            Powerful features designed to make finding travel companions and
            planning trips effortless
          </p>
          <p className="text-accent md:hidden">
            Connect with verified travelers from around the world who share your
            passion for exploration
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 md:gap-2 text-primary">
          {perfectTripFeatures.map((feature) => (
            <div
              key={feature.id}
              className="flex flex-col items-center text-center p-6"
            >
              <div className="mb-4 text-primary">{feature.icon}</div>
              <h2 className="text-2xl font-playfair font-bold mb-4">
                {feature.title}
              </h2>
              <p className="text-accent">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
      {/* how it works  */}
      <div className="bg-base-300 md:py-18 md:px-28 py-16 px-10">
        <div className="text-center pb-10">
          <h1 className="text-primary text-4xl font-playfair font-bold mb-6 ">
            How It Works
          </h1>
          <p className="text-accent">
            Four simple steps to find your perfect travel companion and start
            your adventure
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
          {howItWorksSteps.map((step) => (
            <div
              key={step.id}
              className="flex items-start gap-2 md:gap-6 p-3 md:p-6 bg-white rounded-xl"
            >
              <div className="bg-primary p-3 rounded-xl">{step.icon}</div>
              <div className="flex-1 ml-2">
                <h3 className="text-xl font-semibold md:font-bold text-primary mb-2">
                  {step.title}
                </h3>
                <p className="text-accent md:mb-4">{step.description}</p>
              </div>
              <div className="md:pl-2">
                <span className="text-3xl font-bold text-secondary">
                  #{step.id}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Feature destination */}
      <div className="md:py-18 md:px-28 py-16 px-10">
        {" "}
        <div className="text-center pb-10">
          <h1 className="text-primary text-4xl font-playfair font-bold mb-6 ">
            Featured Destinations
          </h1>
          <p className="text-accent">
            Discover popular destinations where travelers are connecting
          </p>
        </div>
        <div className=" grid-cols-1 md:grid-cols-3 gap-6 hidden md:grid">
          {destinations.map((dest, index) => (
            <div
              key={index}
              className="image-full  transition-all duration-300 cursor-pointer"
            >
              <figure>
                <img
                  src={dest.image}
                  alt={dest.title}
                  className="w-full h-full object-cover rounded-2xl"
                />
              </figure>
              <div className="card-body justify-end ">
                <h3 className="card-title text-white text-2xl font-medium lg:tracking-wide">
                  {dest.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
        <div className="md:hidden ">
          <div className="overflow-x-auto">
            <div className="flex gap-4 pb-4">
              {destinations.map((dest, index) => (
                <div className="shrink-0 w-72" key={index}>
                  <div className="image-full  transition-all duration-300 cursor-pointer">
                    <figure>
                      <img
                        src={dest.image}
                        alt={dest.title}
                        className="w-full h-96 object-cover rounded-2xl"
                      />
                    </figure>
                    <div className="card-body justify-end ">
                      <h3 className="card-title text-white text-2xl font-medium lg:tracking-wide">
                        {dest.title}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Marketplace Personalization Sections */}
      {(!personalizationLoading && 
        (personalization.recommendedListings?.length > 0 || 
         personalization.recentlyViewed?.length > 0 ||
         personalization.mostReviewedListings?.length > 0 ||
         personalization.highestRatedListings?.length > 0 ||
         personalization.recentlyReviewedListings?.length > 0)) && (
        <div className="bg-slate-50 md:py-18 md:px-28 py-16 px-10 text-left border-y border-slate-100">
          <div className="max-w-6xl mx-auto flex flex-col gap-14">
            
            {/* 1. Recommended For You */}
            {personalization.recommendedListings?.length > 0 && (
              <div>
                <div className="mb-6">
                  <h2 className="text-3xl font-playfair font-bold text-primary mb-2 flex items-center gap-2">
                    <span>✨</span> Recommended For You
                  </h2>
                  <p className="text-accent text-sm">
                    Based on your travel interest profile, saved categories, and inquiries.
                  </p>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-6">
                    {personalization.recommendedListings.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate(`/traveldeals/${item.id || item._id}`)}
                        className="bg-white p-4 rounded-[24px] border border-[#c6d7db] hover:shadow-md transition-all shrink-0 w-72 text-left cursor-pointer flex flex-col h-full font-sans"
                      >
                        <div className="relative h-44 rounded-[18px] overflow-hidden mb-3 shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-md">
                            {item.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <FaStar className="text-[#236b72] text-xs" />
                          <span className="text-xs font-bold text-[#236b72]">{item.rating}</span>
                        </div>
                        <h4 className="font-bold text-[#0f4d54] text-sm leading-tight truncate mb-1">{item.name}</h4>
                        <p className="text-[10px] text-[#286f78] truncate mb-3">{item.location}</p>
                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                          <span className="text-sm font-bold text-[#0f4d54]">${item.rawPrice || item.price}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize font-semibold">{item.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Recently Viewed */}
            {personalization.recentlyViewed?.length > 0 && (
              <div>
                <div className="mb-6">
                  <h2 className="text-3xl font-playfair font-bold text-primary mb-2 flex items-center gap-2">
                    <span>⏰</span> Recently Viewed
                  </h2>
                  <p className="text-accent text-sm">
                    Your recently viewed marketplace deals.
                  </p>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-6">
                    {personalization.recentlyViewed.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate(`/traveldeals/${item.id || item._id}`)}
                        className="bg-white p-4 rounded-[24px] border border-[#c6d7db] hover:shadow-md transition-all shrink-0 w-72 text-left cursor-pointer flex flex-col h-full font-sans"
                      >
                        <div className="relative h-44 rounded-[18px] overflow-hidden mb-3 shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-md">
                            {item.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <FaStar className="text-[#236b72] text-xs" />
                          <span className="text-xs font-bold text-[#236b72]">{item.rating}</span>
                        </div>
                        <h4 className="font-bold text-[#0f4d54] text-sm leading-tight truncate mb-1">{item.name}</h4>
                        <p className="text-[10px] text-[#286f78] truncate mb-3">{item.location}</p>
                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                          <span className="text-sm font-bold text-[#0f4d54]">${item.rawPrice || item.price}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize font-semibold">{item.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. Most Reviewed Deals */}
            {personalization.mostReviewedListings?.length > 0 && (
              <div>
                <div className="mb-6">
                  <h2 className="text-3xl font-playfair font-bold text-primary mb-2 flex items-center gap-2">
                    <span>💬</span> Most Reviewed Deals
                  </h2>
                  <p className="text-accent text-sm font-semibold">
                    Deals with the highest volume of traveler reviews and feedback.
                  </p>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-6">
                    {personalization.mostReviewedListings.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate(`/traveldeals/${item.id || item._id}`)}
                        className="bg-white p-4 rounded-[24px] border border-[#c6d7db] hover:shadow-md transition-all shrink-0 w-72 text-left cursor-pointer flex flex-col h-full font-sans"
                      >
                        <div className="relative h-44 rounded-[18px] overflow-hidden mb-3 shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-md">
                            {item.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <FaStar className="text-yellow-500 text-xs" />
                          <span className="text-xs font-bold text-[#236b72]">{item.rating} ({item.reviewCount || 0} reviews)</span>
                        </div>
                        <h4 className="font-bold text-[#0f4d54] text-sm leading-tight truncate mb-1">{item.name}</h4>
                        <p className="text-[10px] text-[#286f78] truncate mb-3">{item.location}</p>
                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                          <span className="text-sm font-bold text-[#0f4d54]">${item.rawPrice || item.price}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize font-semibold">{item.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. Highest Rated Deals */}
            {personalization.highestRatedListings?.length > 0 && (
              <div>
                <div className="mb-6">
                  <h2 className="text-3xl font-playfair font-bold text-primary mb-2 flex items-center gap-2">
                    <span>🏆</span> Highest Rated Deals
                  </h2>
                  <p className="text-accent text-sm font-semibold">
                    Top-rated travel stays, packages, and dining experiences.
                  </p>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-6">
                    {personalization.highestRatedListings.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate(`/traveldeals/${item.id || item._id}`)}
                        className="bg-white p-4 rounded-[24px] border border-[#c6d7db] hover:shadow-md transition-all shrink-0 w-72 text-left cursor-pointer flex flex-col h-full font-sans"
                      >
                        <div className="relative h-44 rounded-[18px] overflow-hidden mb-3 shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-md">
                            {item.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <FaStar className="text-amber-500 text-xs" />
                          <span className="text-xs font-bold text-[#236b72]">{item.rating} ({item.reviewCount || 0} reviews)</span>
                        </div>
                        <h4 className="font-bold text-[#0f4d54] text-sm leading-tight truncate mb-1">{item.name}</h4>
                        <p className="text-[10px] text-[#286f78] truncate mb-3">{item.location}</p>
                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                          <span className="text-sm font-bold text-[#0f4d54]">${item.rawPrice || item.price}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize font-semibold">{item.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. Recently Reviewed Deals */}
            {personalization.recentlyReviewedListings?.length > 0 && (
              <div>
                <div className="mb-6">
                  <h2 className="text-3xl font-playfair font-bold text-primary mb-2 flex items-center gap-2">
                    <span>📣</span> Recently Reviewed
                  </h2>
                  <p className="text-accent text-sm font-semibold">
                    Deals that recently received new traveler reviews.
                  </p>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-6">
                    {personalization.recentlyReviewedListings.map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate(`/traveldeals/${item.id || item._id}`)}
                        className="bg-white p-4 rounded-[24px] border border-[#c6d7db] hover:shadow-md transition-all shrink-0 w-72 text-left cursor-pointer flex flex-col h-full font-sans"
                      >
                        <div className="relative h-44 rounded-[18px] overflow-hidden mb-3 shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-md">
                            {item.badge}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <FaStar className="text-[#236b72] text-xs" />
                          <span className="text-xs font-bold text-[#236b72]">{item.rating} ({item.reviewCount || 0} reviews)</span>
                        </div>
                        <h4 className="font-bold text-[#0f4d54] text-sm leading-tight truncate mb-1">{item.name}</h4>
                        <p className="text-[10px] text-[#286f78] truncate mb-3">{item.location}</p>
                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                          <span className="text-sm font-bold text-[#0f4d54]">${item.rawPrice || item.price}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize font-semibold">{item.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
      {/* join community */}
      <div className="bg-base-300 md:py-18 md:px-28 py-16 px-10">
        <div className="text-center pb-10">
          <h1 className="text-primary text-4xl font-playfair font-bold mb-6 ">
            Join Our Vibrant Community
          </h1>
          <p className="text-accent">
            Connect with fellow travelers, share experiences, and be part of
            something special
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 max-w-6xl mx-auto">
          {communityPosts.slice(0, 3).map((post, index) => (
            <div key={index} className="card bg-base-100   p-6 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="avatar">
                  <div className="w-10 rounded-full bg-slate-200">
                    <img src={post.author.profilephoto} alt="avatar" />
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-sm">
                    {post.author.firstname} {post.author.lastname}
                  </h4>
                  {/* <p className="text-xs text-slate-500">{post.author.handle}</p> */}
                </div>
              </div>
              <p className="text-sm leading-relaxed mb-4">{post.content}</p>
              <p className="text-[10px] text-slate-400 border-b pb-3 mb-3">
                {new Date(post.createdAt).toTimeString().slice(0, 5)} ·{" "}
                {new Date(post.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "2-digit",
                })}
              </p>
              <div className="flex justify-start gap-6 text-slate-400">
                {/* Simplified icons using text/emojis for logic flow */}
                <span className="flex items-center gap-1 text-xs hover:text-primary cursor-pointer">
                  <CiHeart />
                  {(post.likes?.length || 0) + (post.guestLikes || 0)}
                </span>
                {/* <span className="flex items-center gap-1 text-xs hover:text-primary cursor-pointer">
                  <GoComment /> 10
                </span> */}
                <span className="flex items-center gap-1 text-xs hover:text-primary cursor-pointer">
                  <LuShare /> Share
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="card bg-base-100  max-w-6xl mx-auto rounded-3xl overflow-hidden p-10">
          <div className="flex flex-col lg:flex-row gap-10 items-center">
            {/* Left Content */}
            <div className="lg:w-1/2">
              <div className="badge badge-outline bg-base-300/75 border-secondary  py-4 px-4 text-primary gap-2 mb-6">
                <span>
                  <PiMedalLight />
                </span>{" "}
                Leaderboard and Challenges
              </div>
              <h2 className="text-3xl text-primary mb-4">
                Complete & Earn Rewards
              </h2>
              <p className="text-accent mb-8 max-w-md">
                Participate in travel challenges, climb the leaderboard, and
                unlock exclusive badges and rewards. Make every journey count!
              </p>
              <button
                className="btn bg-primary  text-white px-8 rounded-lg"
                onClick={() => navigate("/community")}
              >
                Join Our Community
              </button>
            </div>

            {/* Right Stats Grid */}
            <div className="lg:w-1/2 grid grid-cols-2 gap-4 w-full">
              {[
                { label: "Success rate", value: "98%" },
                { label: "Avg. rating", value: "4.9/5" },
                { label: "Members", value: "50k+" },
                { label: "Countries", value: "150+" },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-base-300/75 border border-secondary p-6 rounded-2xl text-center flex flex-col justify-center items-center"
                >
                  <div className="text-2xl font-bold text-primary">
                    {stat.value}
                  </div>
                  <div className="text-xs text-accent mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Testimonials */}
      <div className="md:py-18 md:px-28 py-16 px-10">
        <div className="text-center pb-10">
          <h1 className="text-primary text-4xl font-playfair font-bold mb-6 ">
            What Travelers Say
          </h1>
          <p className="text-accent">
            Real stories from real travelers who found their perfect companions
          </p>
        </div>
        <Carousel data={testimonials} />
      </div>
      {/* more adventure */}
      <div className="bg-base-300 md:py-18 md:px-28 py-16 px-10">
        <div className="text-center pb-10">
          <p className="badge"> Coming Soon</p>
          <h1 className="text-primary text-4xl font-playfair font-bold mb-6 mt-2 ">
            Save More on Your Adventures
          </h1>
          <p className="text-accent">
            Access exclusive travel deals and partnerships to make your trips
            more affordable
          </p>
        </div>

        {/* 4-Column Grid */}
        <div className="md:grid hidden grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {deals.map((deal, idx) => (
            <div key={idx} className="card bg-white p-6 rounded-xl shadow-sm">
              <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center text-white mb-4">
                {deal.icon}
              </div>
              <div className="badge badge-sm bg-base-300 text-accent border-none font-medium mb-3">
                Up to 40% off
              </div>
              <h4 className="font-bold text-primary text-lg mb-2">
                {deal.title}
              </h4>
              <p className="text-xs text-accent mb-6 leading-relaxed">
                {deal.desc}
              </p>
              <button className="text-sm font-semibold text-accent flex items-center gap-2 hover:gap-3 transition-all">
                Explore Deals{" "}
                <span>
                  {" "}
                  <RxArrowRight />
                </span>
              </button>
            </div>
          ))}
        </div>
        <div className="md:hidden">
          <div className="overflow-x-auto">
            <div className="flex gap-4 pb-4">
              {deals.map((deal, idx) => (
                <div className="shrink-0 w-72" key={idx}>
                  <div className="card bg-white p-6 rounded-xl shadow-sm">
                    <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center text-white mb-4">
                      {deal.icon}
                    </div>
                    <div className="badge badge-sm bg-base-300 text-accent border-none font-medium mb-3">
                      Up to 40% off
                    </div>
                    <h4 className="font-bold text-primary text-lg mb-2">
                      {deal.title}
                    </h4>
                    <p className="text-xs text-accent mb-6 leading-relaxed">
                      {deal.desc}
                    </p>
                    <button className="text-sm font-semibold text-accent flex items-center gap-2 hover:gap-3 transition-all">
                      Explore Deals{" "}
                      <span>
                        {" "}
                        <RxArrowRight />
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Large CTA Card */}
        <div className="card bg-white p-4 md:p-12 text-center rounded-3xl shadow-sm">
          <h2 className="text-3xl  text-primary font-playfair font-bold mb-4">
            Get Access to Premium Deals
          </h2>
          <p className="text-accent max-w-2xl mx-auto mb-8 text-sm leading-relaxed">
            Join MatchMeDuo today and unlock a world of exclusive discounts and
            special offers from our trusted travel partners. Make every trip
            more affordable, enjoyable, and unforgettable!
          </p>
          <button className="btn bg-accent text-white border-none px-10 rounded-lg mx-auto capitalize">
            View All Deals
          </button>
        </div>
      </div>
      {/* FAQ */}
      <div className="bg-base-300/44 p-8 ">
        <div className="bg-white p-8 md:p-14">
          <h2 className="md:hidden text-2xl font-playfair font-bold text-primary mb-4">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto  flex flex-col lg:flex-row gap-12">
            {/* Left Side: Accordion List */}
            <div className="flex-1 space-y-3">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="collapse collapse-arrow bg-base-200 border border-info rounded-xl "
                >
                  <input
                    type="radio"
                    name="my-accordion"
                    defaultChecked={index === 0}
                  />
                  <div className="collapse-title flex items-center gap-4 text-primary font-semibold py-2">
                    {/* Icon Placeholder */}
                    <div className="w-8 h-8 bg-accent text-white rounded-md flex items-center justify-center shrink-0">
                      {/* <div className="border border-white/50 w-4 h-4"></div> */}
                      <VscPreview />
                    </div>
                    {faq.question}
                  </div>
                  <div className="collapse-content text-accent text-sm pl-16">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Side: Header and Contact Card */}
            <div className="lg:w-1/3 flex flex-col gap-8">
              <h2 className="hidden md:block text-2xl font-playfair font-bold text-primary ">
                Frequently Asked Questions
              </h2>

              <div className="bg-base-200 border border-info p-4 rounded-2xl flex flex-col">
                <h3 className=" font-playfair font-bold text-primary">
                  Still have a questions
                </h3>
                <p className="text-accent text-sm leading-tight offset-1 ">
                  Can't find the answer to question? Send us an email and we'll
                  get back to you as soon as possible
                </p>
                <button
                  className="btn bg-primary btn-sm font-normal text-white border-none  w-fit px-8 mt-5"
                  onClick={() =>
                    window.open(
                      "https://mail.google.com/mail/?view=cm&fs=1&to=matchmeduo@gmail.com",
                    )
                  }
                >
                  Send email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
