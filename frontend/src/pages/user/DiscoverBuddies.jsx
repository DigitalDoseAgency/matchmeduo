import React, { useEffect, useState, useCallback, useMemo } from "react";
import { IoLocationOutline, IoFilterOutline } from "react-icons/io5";
import Hero from "@components/shared/Hero";
import UserCard from "@components/User/UserCard";
import RealStoriesCard from "@components/shared/RealStoriesCard";
import { AiOutlineSafety } from "react-icons/ai";
import { MdPermIdentity } from "react-icons/md";
import { GoLock, GoVerified } from "react-icons/go";
import { BsLightningCharge } from "react-icons/bs";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useUserStore from "@stores/user-store";
import { useNavigate } from "react-router";

const DiscoverBuddies = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [buddies, setBuddies] = useState([]);
  const [heroData, setHeroData] = useState({
    title: "",
    subtitle: "",
    image: "",
  });
  const [filters, setFilters] = useState({
    country: "",
    city: "",
    genderPreference: "",
    age: "",
    foodPreferences: [],
    activityStatus: [],
    language: "",
    minBudget: "",
    maxBudget: "",
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedFilters, setAppliedFilters] = useState(null);
  const { isAuthenticated } = useUserStore();
  const navigate = useNavigate();

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleArrayFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const heroRes = await axios.get(
        API_PATHS.HERO_CMS.GET_BY_PAGE("DiscoverBuddy"),
      );
      const response = await axios.get(API_PATHS.USER.VERIFIED_USER);
      setBuddies(response.data.data || []);
      setHeroData(heroRes.data.data || {});
    } catch (error) {
      console.error("Failed to fetch buddies:", error);
      setBuddies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  const filterOptions = useMemo(
    () => ({
      countries: [
        ["usa", "USA"],
        ["canada", "Canada"],
        ["uk", "UK"],
        ["india", "India"],
      ],
      cities: [
        ["california", "California"],
        ["texas", "Texas"],
        ["florida", "Florida"],
        ["newyork", "New York"],
      ],
      ageRanges: ["18-25", "26-35", "36-45", "46+"],
      foodPrefs: ["Vegan", "Vegetarian", "Non-vegetarian", "Any"],
      activities: ["1 hr ago", "1 day ago", "1 week ago", "1 month ago"],
      languages: ["english", "spanish", "french", "german"],
    }),
    [],
  );

  const safetyFeatures = useMemo(
    () => [
      {
        title: "Identity Verification",
        description:
          "All travelers verify their ID, phone, and email to ensure authenticity and build a trusted community.",
        icon: <MdPermIdentity />,
      },
      {
        title: "Verified Profiles",
        description:
          "Users with completed ID checks get a verified badge for reliable connections.",
        icon: <GoVerified />,
      },
      {
        title: "Privacy Controls",
        description:
          "You control who sees your profile and trip info. Block or report users anytime.",
        icon: <GoLock />,
      },
      {
        title: "Reliable Platform",
        description:
          "Check ratings, reviews, and compatibility scores from past travel buddies before connecting.",
        icon: <BsLightningCharge />,
      },
    ],
    [],
  );

  const testimonials = useMemo(
    () => [
      {
        name: "Sarah Johnson",
        location: "New York, USA",
        avatar:
          "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150",
        story:
          "Found my perfect travel buddy through MatchMeDuo! We explored Japan together and it was absolutely amazing. The safety features gave me confidence to travel with someone new.",
        traveledWith: "Emma Chen",
        destination: "Tokyo, Japan",
      },
      {
        name: "Mike Rodriguez",
        location: "California, USA",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        story:
          "Best decision ever! Met an incredible travel companion who shared my love for adventure sports. We went skydiving and hiking across New Zealand together.",
        traveledWith: "Alex Thompson",
        destination: "Auckland, New Zealand",
      },
      {
        name: "Priya Sharma",
        location: "Mumbai, India",
        avatar:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
        story:
          "Traveling solo was scary until I found MatchMeDuo. Connected with someone who became not just a travel buddy but a lifelong friend. Europe trip was unforgettable!",
        traveledWith: "Lisa Martinez",
        destination: "Paris, France",
      },
    ],
    [],
  );

  const filteredBuddies = useMemo(() => {
    return buddies.filter((user) => {
      const q = searchQuery.toLowerCase();
      if (q) {
        const fullName = `${user.firstname} ${user.lastname}`.toLowerCase();
        if (
          !fullName.includes(q) &&
          !user.country?.toLowerCase().includes(q) &&
          !user.states?.toLowerCase().includes(q)
        )
          return false;
      }
      if (appliedFilters) {
        const { country, genderPreference, age, language } = appliedFilters;
        if (country && user.country?.toLowerCase() !== country) return false;
        if (
          genderPreference &&
          genderPreference !== "any" &&
          user.gender !== genderPreference
        )
          return false;
        if (
          language &&
          !user.languages?.map((l) => l.toLowerCase()).includes(language)
        )
          return false;
        if (age) {
          const [min, max] =
            age === "46+" ? [46, Infinity] : age.split("-").map(Number);
          if (user.age < min || user.age > max) return false;
        }
      }
      return true;
    });
  }, [buddies, searchQuery, appliedFilters]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="loading loading-spinner loading-xl"></div>
      </div>
    );
  }

  return (
    <>
      {/* Hero section */}
      <Hero
        title={heroData.title || ""}
        subtitle={heroData.subtitle}
        backgroundImage={heroData.image}
      >
        {/* Search Form */}
        <div className="card bg-base-300 max-w-5xl min-w-2xl mx-auto mt-8 mb-20">
          <div className="card-body">
            <div className="card-title text-primary flex justify-between w-full">
              <h3>Find Travel Buddy</h3>
              <button
                className="btn btn-outline btn-sm bg-white border-info"
                onClick={() => setIsFilterOpen(true)}
              >
                <IoFilterOutline />
                <span>Filters</span>
              </button>
            </div>
            <input
              type="text"
              placeholder="Search by name or location..."
              className="input input-bordered w-full text-primary mt-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="card-actions justify-center mt-3">
              <button className="btn btn-primary">Search Buddy</button>
            </div>
          </div>
        </div>
      </Hero>

      {/* Filter Dialog */}
      {isFilterOpen && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl max-h-[90vh] overflow-y-auto text-primary">
            <h3 className="font-bold text-lg mb-4">Filters</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Location Filters */}
              <div className="form-control">
                <label className="label">
                  <span className="text-primary font-semibold">
                    Buddy's Country
                  </span>
                </label>
                <select
                  className="select"
                  value={filters.country}
                  onChange={(e) => updateFilter("country", e.target.value)}
                >
                  <option value="" hidden>
                    Select Country
                  </option>
                  {filterOptions.countries.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="text-primary font-semibold">
                    Buddy's City
                  </span>
                </label>
                <select
                  className="select"
                  value={filters.city}
                  onChange={(e) => updateFilter("city", e.target.value)}
                >
                  <option value="" hidden>
                    Select City
                  </option>
                  {filterOptions.cities.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gender Preference */}
              <div className="form-control">
                <label className="label">
                  <span className="text-primary font-semibold">
                    Gender Preference
                  </span>
                </label>
                <div className="flex flex-col gap-2">
                  {["male", "female", "any"].map((gender) => (
                    <label
                      key={gender}
                      className="label cursor-pointer justify-start gap-3"
                    >
                      <input
                        type="radio"
                        name="genderPref"
                        value={gender}
                        className="radio radio-primary"
                        checked={filters.genderPreference === gender}
                        onChange={(e) =>
                          updateFilter("genderPreference", e.target.value)
                        }
                      />
                      <span className="label-text">
                        {gender.charAt(0).toUpperCase() + gender.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Buddy's Age */}
              <div className="form-control">
                <label className="label">
                  <span className="text-primary font-semibold">
                    Buddy's Age
                  </span>
                </label>
                <select
                  className="select"
                  value={filters.age}
                  onChange={(e) => updateFilter("age", e.target.value)}
                >
                  <option value="" hidden>
                    Select Age Range
                  </option>
                  {filterOptions.ageRanges.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Language Preference */}
            <div className="form-control mt-4">
              <label className="label">
                <span className="text-primary font-semibold">
                  Language Preference
                </span>
              </label>
              <select
                className="select"
                value={filters.language}
                onChange={(e) => updateFilter("language", e.target.value)}
              >
                <option value="" hidden>
                  Select Language
                </option>
                {filterOptions.languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget Range */}
            {/* <div className="form-control mt-4">
              <label className="label">
                <span className="text-primary font-semibold">Budget Range</span>
              </label>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min"
                  className="input input-bordered flex-1"
                  value={filters.minBudget}
                  onChange={(e) => updateFilter("minBudget", e.target.value)}
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="input input-bordered flex-1"
                  value={filters.maxBudget}
                  onChange={(e) => updateFilter("maxBudget", e.target.value)}
                />
              </div>
            </div> */}

            <div className="modal-action mt-6">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setFilters({
                    country: "",
                    city: "",
                    genderPreference: "",
                    age: "",
                    foodPreferences: [],
                    activityStatus: [],
                    language: "",
                    minBudget: "",
                    maxBudget: "",
                  });
                  setAppliedFilters(null);
                  setIsFilterOpen(false);
                }}
              >
                Clear
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setAppliedFilters({ ...filters });
                  setIsFilterOpen(false);
                }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Travel buddies list */}
      <div className="bg-base-300 md:py-18 md:px-28 py-8 px-4">
        <div className="relative flex items-center justify-center mb-6">
          <h1 className="text-primary text-2xl md:text-3xl font-urbanist font-bold tracking-wider">
            Travel Buddies
          </h1>
          <button
            className="btn btn-outline btn-sm btn-primary absolute right-0"
            onClick={() => navigate("/allbuddies")}
          >
            View More
          </button>
        </div>
        {/* Buddies list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 justify-items-center">
          {filteredBuddies.length > 0 ? (
            filteredBuddies
              .slice(0, 8)
              .map((user) => <UserCard users={user} key={user._id} />)
          ) : (
            <p className="col-span-full text-center text-accent py-10">
              No buddies found matching your criteria.
            </p>
          )}
        </div>
        {/* Email Alert Form */}
        <div className="flex justify-center mt-12">
          <div className="bg-white rounded-2xl p-8 max-w-200 w-full">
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
      {/* Travel with confidence */}
      <div className=" md:py-18 md:px-28 py-8 px-4">
        <div className="text-center pb-10">
          <h1 className="text-primary text-2xl md:text-4xl font-playfair font-bold mb-6 ">
            Travel with Confidence
          </h1>
          <p className="text-accent ">
            We've built multiple layers of security and verification to ensure
            you connect with genuine, trustworthy travelers. Your safety comes
            first, always.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {safetyFeatures.map(({ title, description, icon }) => (
            <div
              key={title}
              className="bg-basepink rounded-lg p-6 text-center border border-pinkborder"
            >
              <div className="w-12 h-12 bg-white text-primary text-2xl rounded-lg border border-pinkborder flex items-center justify-center mx-auto mb-4">
                {icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {title}
              </h3>
              <p className="text-sm text-gray-600">{description}</p>
            </div>
          ))}
        </div>

        {/* 24/7 Safety Support */}
        <div className="bg-basepink border border-pinkborder rounded-lg p-6 flex items-start gap-4 max-w-4xl mx-auto">
          <div className=" text-primary flex items-center justify-center shrink-0 mt-1">
            <AiOutlineSafety size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              24/7 Safety Support
            </h3>
            <p className="text-gray-600">
              Our dedicated safety team is available around the clock to handle
              reports, verify profiles, and assist with any concerns. We take
              every report seriously and act swiftly to maintain a safe
              community.
            </p>
          </div>
        </div>
      </div>
      {/* realstories */}
      <div className="bg-base-300 md:py-18 md:px-28 py-8 px-4">
        <div className="text-center pb-10">
          <h1 className="text-primary text-2xl md:text-4xl font-playfair font-bold mb-6 ">
            Real Stories from Real Travelers
          </h1>
          <p className="text-accent ">
            Join thousands of travelers who found their perfect travel
            companions and created unforgettable memories together.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
          {testimonials.map((story, index) => (
            <RealStoriesCard key={`${story.name}-${index}`} {...story} />
          ))}
        </div>
        <p className="text-accent text-center text-2xl mt-10 font-urbanist">
          Over{" "}
          <span className="text-primary font-semibold">
            50,000+ successful connections
          </span>{" "}
          and counting!
        </p>
      </div>
      {/* Post Trip & Get Suggestions Section */}
      <div className="md:py-18 md:px-28 py-8 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Post your Trip & Find Buddies */}
          <div className="text-left max-sm:text-center">
            <h2 className="text-primary text-xl md:text-2xl font-bold mb-4 font-playfair">
              Post your Trip & Find Buddies
            </h2>
            <p className="text-accent  mb-6">
              Have a destination in mind? Post your trip with itinerary, budget,
              and style, and matching users will find you instantly.
            </p>
            <button
              className="btn btn-accent text-white px-6"
              onClick={() => {
                isAuthenticated ? navigate("/trip/new") : navigate("/auth");
              }}
            >
              Post Your Trip
            </button>
          </div>

          {/* Get Personalized Suggestions */}
          <div className="text-left max-sm:text-center">
            <h2 className="text-primary text-xl md:text-2xl font-bold mb-4 font-playfair">
              Get Personalized Suggestions
            </h2>
            <p className="text-accent  mb-6">
              Let us help you find your perfect match based on your preferences,
              dates, and similar travel style.
            </p>
            <button className="btn btn-accent text-white px-6">
              Find travel buddy
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default DiscoverBuddies;
