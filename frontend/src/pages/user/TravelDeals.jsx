import Hero from "@components/shared/Hero";
import { API_PATHS, BASE_URL } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { FaStar, FaArrowRight, FaArrowLeft, FaHeart, FaClock } from "react-icons/fa";
import { FiMapPin, FiBookmark, FiSearch, FiX, FiSliders, FiFilter, FiHeart } from "react-icons/fi";
import { useSearchParams, useNavigate } from "react-router";
import useUserStore from "@stores/user-store";
import toast from "react-hot-toast";

// Fallback images mapping


const CATEGORY_META = {
  travel: {
    title: "Travel Packages",
    subtitle: "Curated trips with flights, hotels, and activities for hassle-free adventures."
  },
  hotel: {
    title: "Hotel Deals",
    subtitle: "Exclusive discounts on hotels worldwide, from cozy stays to luxury resorts."
  },
  restaurant: {
    title: "Food & Dining",
    subtitle: "Enjoy local flavors and top dining experiences at special prices."
  },
  activity: {
    title: "Activities",
    subtitle: "Adventure tours, cultural experiences, and guided activities at great deals."
  }
};

const CATEGORY_TAGS = {
  travel: { text: "Travel Package", icon: "✈️", style: "bg-teal-50/90 text-teal-700 border-teal-100" },
  hotel: { text: "Hotel Stay", icon: "🏨", style: "bg-blue-50/90 text-blue-700 border-blue-100" },
  restaurant: { text: "Dining Deal", icon: "🍴", style: "bg-rose-50/90 text-rose-700 border-rose-100" },
  activity: { text: "Activity", icon: "🏄", style: "bg-amber-50/90 text-amber-700 border-amber-100" }
};

const DealCard = ({ 
  id, 
  badge, 
  image, 
  rating, 
  category, 
  
  searchOrigin, 
  isSaved, 
  onToggleSave,

  overview,
  duration,
  partnerName,
  location
}) => {
  const navigate = useNavigate();
  

  // Extract city for mockup dynamic matching
  const city = location ? location.split(",")[0].trim() : "Various";

  const displayTitle = 
    category === "travel" ? `${city} ` :
    category === "hotel" ? ` ${city}` :
    category === "restaurant" ? (location && location.includes("Tokyo") ? "Sukiyabashi Jiro" : partnerName) :
    (overview && overview.toLowerCase().includes("helicopter") ? "Helicopter Tour" : `${city} Tour`);

  const displayDesc = 
    category === "travel" ? `${duration }` :
    category === "hotel" ? ` ${city}` :
    category === "restaurant" ? (location ) :
    (overview && overview.toLowerCase().includes("helicopter") ? "Breathtaking Aerial Tours" : "Scenic Adventure Tour");

  return (
    <div className="bg-white rounded-3xl p-4 flex flex-col h-full shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 relative select-none">
      {/* Image Container */}
      <div className="relative w-full h-48 rounded-2xl overflow-hidden mb-3 shrink-0 font-sans">
        <img 
          src={image} 
          alt={displayTitle} 
          className="w-full h-full object-cover" 
          onError={(e) => {
            e.target.onerror = null;
          }}
        />
        {/* Discount Badge */}
        {badge && (
          <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-[10px] uppercase tracking-wider shadow-sm">
            {badge}
          </span>
        )}
      </div>
      
      {/* Card Content */}
      <div className="flex flex-col flex-1 font-sans">
        {/* Rating Row */}
        <div className="flex items-center gap-1 text-[#236b72] text-xs font-extrabold mb-1.5 text-left">
          <FaStar className="text-[#236b72] text-xs" />
          <span>{rating || 4.9}</span>
        </div>
        
        {/* Title */}
        <h4 
          onClick={() => navigate(`/traveldeals/${id}`, { state: { searchOrigin } })}
          className="font-bold text-[#0f4d54] text-base leading-snug tracking-tight mb-1 cursor-pointer hover:text-[#236b72] transition-colors text-left line-clamp-1"
        >
          {displayTitle}
        </h4>

        {/* Location Row */}
        {location && (
          <div className="flex items-center gap-1 text-slate-400 text-xs mb-2 text-left">
            <FiMapPin className="text-[#236b72] text-xs shrink-0" />
            <span className="truncate font-medium">{location}</span>
          </div>
        )}

        {/* Description Row */}
        <p className="text-left text-slate-500 text-[11px] font-semibold mb-4 line-clamp-1">
          {displayDesc}
        </p>
        
        {/* Actions Bottom Row */}
        <div className="mt-auto flex items-center gap-3">
          <button 
            onClick={() => navigate(`/traveldeals/${id}`, { state: { searchOrigin } })}
            className="bg-[#236b72] hover:bg-[#1a5359] text-white text-xs font-semibold py-2.5 rounded-xl flex-1 text-center cursor-pointer transition-all border border-transparent shadow-sm"
          >
            View Details
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleSave) onToggleSave(id);
            }}
            className={`rounded-xl w-11 h-11 border flex items-center justify-center cursor-pointer transition-all ${
              isSaved 
                ? "bg-[#236b72]/15 text-[#236b72] border-[#236b72]" 
                : "bg-white text-[#236b72] border-[#c6d7db]/80 hover:bg-slate-50"
            }`}
          >
            <FiBookmark className={`text-lg ${isSaved ? "fill-[#236b72]" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

const SkeletonCard = () => (
  <div className="bg-white rounded-3xl p-4 flex flex-col h-full animate-pulse shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
    <div className="w-full h-48 bg-slate-100 rounded-2xl mb-3 shrink-0" />
    <div className="flex flex-col flex-1">
      <div className="w-12 h-4 bg-slate-100 rounded-md mb-2" />
      <div className="w-3/4 h-5 bg-slate-100 rounded-md mb-2" />
      <div className="w-1/2 h-3.5 bg-slate-100 rounded-md mb-3" />
      <div className="w-full h-3.5 bg-slate-100 rounded-md mb-4" />
      <div className="mt-auto flex items-center gap-3">
        <div className="flex-1 h-11 bg-slate-100 rounded-xl" />
        <div className="w-11 h-11 bg-slate-100 rounded-xl" />
      </div>
    </div>
  </div>
);

const Section = ({ title, subtitle, items, loading, onViewMore, savedIds = [], onToggleSave }) => (
  <div className="mb-14 font-sans text-left">
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 pb-2 border-b border-[#c6d7db]/40">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f4d54] tracking-tight font-serif mb-1">{title}</h2>
        {subtitle && <p className="text-[#236b72] text-xs sm:text-sm font-semibold max-w-2xl">{subtitle}</p>}
      </div>
      {onViewMore && (
        <button
          onClick={onViewMore}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 px-5 py-2.5 rounded-full transition-all duration-200 shadow-sm border border-slate-200/50 cursor-pointer self-start sm:self-auto shrink-0"
        >
          View More <FaArrowRight className="text-[10px]" />
        </button>
      )}
    </div>
    <div className="flex overflow-x-auto pb-4 pt-1 px-1 gap-5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6">
      {loading
        ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="w-72 shrink-0 sm:w-auto sm:shrink">
              <SkeletonCard />
            </div>
          ))
        : Array.isArray(items) && items.slice(0, 4).map((item) => (
            <div key={item.id} className="w-72 shrink-0 sm:w-auto sm:shrink">
              <DealCard 
                key={item.id} 
                {...item} 
                isSaved={savedIds.includes(item.id)} 
                onToggleSave={onToggleSave}
              />
            </div>
          ))}
    </div>
  </div>
);

const TravelDeals = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchContainerRef = useRef(null);

  // Authentication store details
  const { accessToken, isAuthenticated } = useUserStore();

  // Saved ids & Recently viewed listings
  const [savedIds, setSavedIds] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Hero CMS details
  const [heroData, setHeroData] = useState({ title: "", subtitle: "", image: "" });
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [food, setFood] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Global fallbacks for empty state and details
  const [allFeaturedDeals, setAllFeaturedDeals] = useState([]);
  const [allPopularDeals, setAllPopularDeals] = useState([]);

  // Search Results States
  const [listings, setListings] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });

  // Autocomplete Suggestions
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [suggestions, setSuggestions] = useState({ categories: [], listings: [], locations: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Mobile Filter Drawer Toggle
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Parse URL Search Parameters
  const activeCategory = searchParams.get("category") || "";
  const activeSearch = searchParams.get("search") || "";
  const activeFeatured = searchParams.get("featured") || "";
  const activeMinPrice = searchParams.get("minPrice") || "";
  const activeMaxPrice = searchParams.get("maxPrice") || "";
  const activeRating = searchParams.get("rating") || "";
  const activePopular = searchParams.get("popular") || "";
  const activeVerified = searchParams.get("verified") || "";
  const activeSortBy = searchParams.get("sortBy") || "recent";
  const activePage = Number(searchParams.get("page")) || 1;

  const hasActiveFilters = !!(
    activeCategory ||
    activeSearch ||
    activeFeatured ||
    activeMinPrice ||
    activeMaxPrice ||
    activeRating ||
    activePopular ||
    activeVerified
  );

  // Local state for Price inputs (prevent query execution on every keypress)
  const [localMinPrice, setLocalMinPrice] = useState(activeMinPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(activeMaxPrice);

  // Update input text if query changes externally (e.g. back button / direct link)
  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  useEffect(() => {
    setLocalMinPrice(activeMinPrice);
    setLocalMaxPrice(activeMaxPrice);
  }, [activeMinPrice, activeMaxPrice]);

  // Map listing response object to UI properties
  const mapListing = (item) => {
    const discountPercent =
      item.offerPrice && item.price
        ? Math.round(((item.price - item.offerPrice) / item.price) * 100)
        : 0;

    let defaultBadge = "Save $100+";
    if (item.category === "hotel") defaultBadge = "Upto 40% off";
    else if (item.category === "restaurant") defaultBadge = "Upto 15% off";
    else if (item.category === "activity") defaultBadge = "Upto 10% off";

    let imageUrl = item.listingImage;
    if (imageUrl && !imageUrl.startsWith("http")) {
      imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
    }

    return {
      id: item._id,
      badge: discountPercent > 0 ? `Save ${discountPercent}%` : defaultBadge,
      image: imageUrl ,
      rating: item.rating || 4.9,
      name: item.partnerId?.name ,
      location: `${item.city }, ${item.country || ""}`,
      desc: `${item.duration} | ${item.overview}`,
      category: item.category,
      rawPrice: item.offerPrice || item.price || 0,
      rawRating: item.rating || 4.9,
      createdAt: item.createdAt || new Date(),
      price: item.price,
      offerPrice: item.offerPrice,
      reviewCount: item.reviewCount || 0,
      overview: item.overview,
      duration: item.duration,
      partnerName: item.partnerId?.name || "Special Deal"
    };
  };

  // Helper to update specific search param
  const updateFilterParam = (key, value) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (value === undefined || value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      if (key !== "page") {
        next.set("page", "1"); // Reset pagination page on filter edits
      }
      return next;
    });
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setSearchInput("");
  };

  // Fetch saved listings
  useEffect(() => {
    if (isAuthenticated && accessToken) {
      axios
        .get(API_PATHS.LISTING.GET_SAVED_ALL, {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
        .then((res) => {
          if (res.data.success) {
            setSavedIds(res.data.data.map((item) => item.id));
          }
        })
        .catch((err) => console.error("Error loading user saved listings:", err));
    } else {
      setSavedIds([]);
    }
  }, [isAuthenticated, accessToken]);

  // Fetch personalization data unconditionally (so guests get social proof lists too)
  useEffect(() => {
    const config = {};
    if (isAuthenticated && accessToken) {
      config.headers = { Authorization: `Bearer ${accessToken}` };
    }
    axios
      .get(API_PATHS.PERSONALIZATION, config)
      .then((res) => {
        if (res.data.success) {
          const data = res.data.data;
          if (data.recentlyViewed) setRecentlyViewed(data.recentlyViewed);
        }
      })
      .catch((err) => console.error("Error loading personalization data:", err));
  }, [isAuthenticated, accessToken]);

  // Handle optimistic toggle saving for listings
  const handleToggleSave = async (listingId) => {
    if (!isAuthenticated) {
      toast.error("Please log in to save listings.");
      navigate("/auth", { state: { redirectTo: "/traveldeals" } });
      return;
    }

    const isCurrentlySaved = savedIds.includes(listingId);
    // Optimistic local state update
    if (isCurrentlySaved) {
      setSavedIds((prev) => prev.filter((id) => id !== listingId));
    } else {
      setSavedIds((prev) => [...prev, listingId]);
    }

    try {
      if (isCurrentlySaved) {
        const res = await axios.delete(API_PATHS.LISTING.SAVE(listingId), {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.data.success) {
          toast.success("Removed from saved listings");
        } else {
          // Revert optimistic update
          setSavedIds((prev) => [...prev, listingId]);
          toast.error("Failed to remove listing");
        }
      } else {
        const res = await axios.post(
          API_PATHS.LISTING.SAVE(listingId),
          {},
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        if (res.data.success) {
          toast.success("Listing saved successfully!");
        } else {
          // Revert optimistic update
          setSavedIds((prev) => prev.filter((id) => id !== listingId));
          toast.error("Failed to save listing");
        }
      }
    } catch (err) {
      console.error("Error saving listing:", err);
      // Revert optimistic update
      if (isCurrentlySaved) {
        setSavedIds((prev) => [...prev, listingId]);
      } else {
        setSavedIds((prev) => prev.filter((id) => id !== listingId));
      }
      toast.error("An error occurred. Please try again.");
    }
  };

  // Load Hero CMS & Fallbacks
  useEffect(() => {
    axios
      .get(API_PATHS.HERO_CMS.GET_BY_PAGE("B2B"))
      .then((res) => setHeroData(res.data.data || {}))
      .catch(() => {});

    // Fetch fallbacks on-mount for empty state displays
    axios
      .get(API_PATHS.LISTING.GET_ALL, { params: { popular: "true", limit: 4 } })
      .then((res) => {
        if (res.data.success) setAllFeaturedDeals(res.data.data.map(mapListing));
      })
      .catch(() => {});

    axios
      .get(API_PATHS.LISTING.GET_ALL, { params: { popular: "true", limit: 4 } })
      .then((res) => {
        if (res.data.success) setAllPopularDeals(res.data.data.map(mapListing));
      })
      .catch(() => {});

    // Load default sections listings
    axios
      .get(API_PATHS.LISTING.GET_ALL, { params: { limit: 100 } })
      .then((res) => {
        const listingsList = res.data.data || [];
        const mappedListings = listingsList.map(mapListing);

        setPackages(mappedListings.filter((l) => l.category === "travel"));
        setHotels(mappedListings.filter((l) => l.category === "hotel"));
        setFood(mappedListings.filter((l) => l.category === "restaurant"));
        setActivities(mappedListings.filter((l) => l.category === "activity"));
      })
      .catch((err) => {
        console.error("Failed loading on-mount listings:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Fetch search query results server-side
  useEffect(() => {
    if (!hasActiveFilters) return;

    setSearchLoading(true);
    const params = {
      limit: 12,
      page: activePage,
      sortBy: activeSortBy
    };

    if (activeCategory) params.category = activeCategory;
    if (activeSearch) params.search = activeSearch;

    if (activeMinPrice) params.minPrice = activeMinPrice;
    if (activeMaxPrice) params.maxPrice = activeMaxPrice;
    if (activeRating) params.rating = activeRating;
    if (activePopular) params.popular = activePopular;
    if (activeVerified) params.verified = activeVerified;

    axios
      .get(API_PATHS.LISTING.GET_ALL, { params })
      .then((res) => {
        if (res.data.success) {
          setListings(res.data.data.map(mapListing));
          setPagination(res.data.pagination || { total: 0, page: 1, limit: 12, totalPages: 1 });
        }
      })
      .catch((err) => {
        console.error("Failed fetching search listings:", err);
        setListings([]);
      })
      .finally(() => {
        setSearchLoading(false);
      });
  }, [searchParams]);

  // Autocomplete query suggestions logic
  useEffect(() => {
    if (searchInput.trim().length < 2) {
      setSuggestions({ categories: [], listings: [], locations: [] });
      return;
    }

    const timer = setTimeout(() => {
      axios
        .get(API_PATHS.LISTING.GET_SUGGESTIONS, { params: { q: searchInput } })
        .then((res) => {
          if (res.data.success) {
            setSuggestions(res.data.data);
          }
        })
        .catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Click outside to close autocomplete
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSearchSubmit = () => {
    updateFilterParam("search", searchInput);
    setShowSuggestions(false);
  };

  // Filter panel details component
  const FilterPanelContent = () => (
    <div className="flex flex-col gap-6 text-[#236b72]">
      {/* Category selection */}
      <div>
        <h4 className="font-bold text-[#0f4d54] text-sm mb-3">Category</h4>
        <div className="flex flex-col gap-2">
          {[
            { id: "", label: "All Categories" },
            { id: "travel", label: "Travel Packages" },
            { id: "hotel", label: "Hotel Deals" },
            { id: "restaurant", label: "Food & Dining" },
            { id: "activity", label: "Activities" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateFilterParam("category", cat.id)}
              className={`btn btn-sm text-left justify-start rounded-xl border border-slate-200 cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-[#236b72] text-white border-none"
                  : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {activeCategory === cat.id && <span className="mr-1.5">✓</span>}
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price filter */}
      <div>
        <h4 className="font-bold text-[#0f4d54] text-sm mb-3">Price Range</h4>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min Price"
            value={localMinPrice}
            onChange={(e) => setLocalMinPrice(e.target.value)}
            className="input input-bordered input-sm w-full rounded-xl bg-white border-slate-200 text-slate-700 text-xs"
          />
          <span className="text-slate-400 font-medium">-</span>
          <input
            type="number"
            placeholder="Max Price"
            value={localMaxPrice}
            onChange={(e) => setLocalMaxPrice(e.target.value)}
            className="input input-bordered input-sm w-full rounded-xl bg-white border-slate-200 text-slate-700 text-xs"
          />
        </div>
        <button
          onClick={() => {
            updateFilterParam("minPrice", localMinPrice);
            updateFilterParam("maxPrice", localMaxPrice);
          }}
          className="btn btn-sm btn-outline border-[#236b72] text-[#236b72] hover:bg-[#236b72] hover:text-white w-full rounded-xl mt-3 font-semibold text-xs cursor-pointer h-9 min-h-0"
        >
          Apply Price
        </button>
      </div>

      {/* Rating filter */}
      <div>
        <h4 className="font-bold text-[#0f4d54] text-sm mb-3">Rating</h4>
        <div className="flex flex-col gap-2">
          {[
            { stars: "4", label: "4+ Stars" },
            { stars: "3", label: "3+ Stars" },
            { stars: "2", label: "2+ Stars" },
          ].map((item) => (
            <button
              key={item.stars}
              onClick={() => updateFilterParam("rating", activeRating === item.stars ? "" : item.stars)}
              className={`btn btn-sm text-left justify-start rounded-xl border border-slate-200 cursor-pointer ${
                activeRating === item.stars
                  ? "bg-[#236b72] text-white border-none"
                  : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <FaStar className="text-yellow-500 mr-1.5 text-xs shrink-0" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Specific listing features switches */}
      <div className="border-t border-slate-100 pt-4 flex flex-col gap-4">
        <label className="flex items-center justify-between cursor-pointer select-none text-xs font-semibold text-slate-700">
          <span>Popular (High performance)</span>
          <input
            type="checkbox"
            className="checkbox checkbox-primary checkbox-sm rounded-lg"
            checked={activePopular === "true"}
            onChange={(e) => updateFilterParam("popular", e.target.checked ? "true" : "")}
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer select-none text-xs font-semibold text-slate-700">
          <span>Verified Partners Only</span>
          <input
            type="checkbox"
            className="checkbox checkbox-primary checkbox-sm rounded-lg"
            checked={activeVerified === "true"}
            onChange={(e) => updateFilterParam("verified", e.target.checked ? "true" : "")}
          />
        </label>
      </div>

      {/* Clear Filters */}
      <button
        onClick={clearAllFilters}
        className="btn btn-sm btn-ghost hover:bg-red-50 text-red-600 hover:text-red-700 font-bold w-full rounded-xl mt-2 text-xs border border-transparent hover:border-red-100"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      <Hero
        title={
          activeCategory && CATEGORY_META[activeCategory]
            ? CATEGORY_META[activeCategory]?.title 
            : (heroData.title || "Travel Deals")
        }
        subtitle={
          activeCategory && CATEGORY_META[activeCategory]
            ? CATEGORY_META[activeCategory]?.subtitle 
            : (heroData.subtitle || "Best rates on packages, stays, dining, and tours")
        }
        backgroundImage={heroData.image}
      />

      <div className="bg-[#e9f4f2] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {hasActiveFilters ? (
            // ─── SEARCH & FILTERED VIEW ──────────────────────────────────────────
            <div className="flex flex-col lg:flex-row gap-8 text-left">
              {/* Desktop Filters Sidebar */}
              <div className="hidden lg:block lg:w-1/4 shrink-0 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm h-fit">
                <div className="flex items-center gap-2 pb-4 mb-6 border-b border-slate-100 font-playfair font-bold text-lg text-[#0f4d54]">
                  <FiSliders /> Filter Panel
                </div>
                <FilterPanelContent />
              </div>

              {/* Search Results Area */}
              <div className="flex-1">
                {/* Result count & sorting */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <div>
                    <h3 className="font-playfair font-bold text-xl text-slate-800">
                      Search Results
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-semibold">
                      Showing {listings.length} of {pagination.total} matching deals
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {/* Mobile Filters Trigger */}
                    <button
                      onClick={() => setIsMobileFilterOpen(true)}
                      className="lg:hidden btn btn-outline btn-sm border-slate-200 text-[#236b72] hover:bg-slate-50 rounded-xl flex items-center gap-2 cursor-pointer font-bold"
                    >
                      <FiFilter /> Filters
                    </button>

                    <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Sort by:</span>
                    <select
                      value={activeSortBy}
                      onChange={(e) => updateFilterParam("sortBy", e.target.value)}
                      className="select select-bordered select-sm bg-white rounded-xl border-slate-200 text-xs text-slate-700 font-bold focus:outline-none h-9"
                    >
                      <option value="recent">Newest Deals</option>
                      <option value="popular">Most Popular</option>
                      <option value="views">Most Viewed</option>
                      <option value="rating">Highest Rated</option>
                      <option value="price_low_high">Price: Low to High</option>
                      <option value="price_high_low">Price: High to Low</option>
                    </select>
                  </div>
                </div>

                {/* Listings Grid */}
                {searchLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <SkeletonCard key={i} />
                    ))}
                  </div>
                ) : listings.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {listings.map((item) => (
                        <DealCard 
                          key={item.id} 
                          {...item} 
                          searchOrigin={activeSearch} 
                          isSaved={savedIds.includes(item.id)} 
                          onToggleSave={handleToggleSave} 
                        />
                      ))}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2 mt-12 select-none">
                        <button
                          disabled={pagination.page <= 1}
                          onClick={() => updateFilterParam("page", String(pagination.page - 1))}
                          className="btn btn-outline border-slate-200 text-[#236b72] hover:bg-[#236b72] hover:text-white rounded-xl cursor-pointer disabled:opacity-40 px-3 py-1 text-xs"
                        >
                          <FaArrowLeft className="text-[10px]" /> Previous
                        </button>
                        
                        {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                          const p = idx + 1;
                          return (
                            <button
                              key={p}
                              onClick={() => updateFilterParam("page", String(p))}
                              className={`btn w-9 h-9 min-h-0 p-0 rounded-xl cursor-pointer text-xs font-bold ${
                                pagination.page === p
                                  ? "bg-[#236b72] text-white border-none"
                                  : "btn-outline border-slate-200 text-[#236b72] hover:bg-slate-50"
                              }`}
                            >
                              {p}
                            </button>
                          );
                        })}
                        
                        <button
                          disabled={pagination.page >= pagination.totalPages}
                          onClick={() => updateFilterParam("page", String(pagination.page + 1))}
                          className="btn btn-outline border-slate-200 text-[#236b72] hover:bg-[#236b72] hover:text-white rounded-xl cursor-pointer disabled:opacity-40 px-3 py-1 text-xs"
                        >
                          Next <FaArrowRight className="text-[10px]" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  // ─── EMPTY STATEfallback ───────────────────────────────────────
                  <div className="flex flex-col items-center">
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 shadow-sm w-full mb-10 px-6">
                      <span className="text-5xl">🏜️</span>
                      <h3 className="text-lg font-bold text-slate-800 mt-4 font-playfair">No matching deals found</h3>
                      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto font-sans font-medium">
                        We couldn't find any listings matching your search or filters. Try removing some filters or updating your query.
                      </p>
                      <button
                        onClick={clearAllFilters}
                        className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl mt-6 px-6 cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </div>

                    {/* Suggested Categories */}
                    <div className="w-full mb-14 text-left">
                      <h3 className="text-lg font-bold text-slate-800 font-playfair mb-4">Suggested Categories</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { id: "travel", name: "Travel Packages", emoji: "✈️" },
                          { id: "hotel", name: "Hotel Deals", emoji: "🏨" },
                          { id: "restaurant", name: "Food & Dining", emoji: "🍔" },
                          { id: "activity", name: "Activities", emoji: "🏄" }
                        ].map(sc => (
                          <button
                            key={sc.id}
                            onClick={() => updateFilterParam("category", sc.id)}
                            className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md hover:border-[#236b72] transition-all text-left flex flex-col justify-between h-28 cursor-pointer font-sans"
                          >
                            <span className="text-2xl">{sc.emoji}</span>
                            <span className="font-bold text-[#0f4d54] text-sm">{sc.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>



                    {/* Popular fallbacks */}
                    {allPopularDeals.length > 0 && (
                      <div className="w-full text-left">
                        <h3 className="text-lg font-bold text-slate-800 font-playfair mb-4 flex items-center gap-2">
                          <span>🔥</span> Top Performing Deals
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                          {allPopularDeals.slice(0, 4).map((item) => (
                            <DealCard 
                              key={item.id} 
                              {...item} 
                              isSaved={savedIds.includes(item.id)} 
                              onToggleSave={handleToggleSave} 
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            // ─── MAIN LANDING DASHBOARD VIEW ─────────────────────────────────────
            <div>
             
           

              {/* Category Sections */}
              <div className="text-left">
                <Section
                  title="Travel Packages"
                  subtitle="Curated trips with flights, hotels, and activities for hassle-free adventures."
                  items={packages}
                  loading={loading}
                  onViewMore={() => setSearchParams({ category: "travel" })}
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                />
                <Section
                  title="Hotel Deals"
                  subtitle="Exclusive discounts on hotels worldwide, from cozy stays to luxury resorts."
                  items={hotels}
                  loading={loading}
                  onViewMore={() => setSearchParams({ category: "hotel" })}
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                />
                <Section
                  title="Food & Dining"
                  subtitle="Enjoy local flavors and top dining experiences at special prices."
                  items={food}
                  loading={loading}
                  onViewMore={() => setSearchParams({ category: "restaurant" })}
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                />
                <Section
                  title="Activities"
                  subtitle="Adventure tours, cultural experiences, and guided activities at great deals."
                  items={activities}
                  loading={loading}
                  onViewMore={() => setSearchParams({ category: "activity" })}
                  savedIds={savedIds}
                  onToggleSave={handleToggleSave}
                />
              </div>
                 {recentlyViewed && recentlyViewed.length > 0 && (
                <div className="mb-14 text-left">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-600 bg-slate-100 px-3 py-1 rounded-full">🕒 HISTORY</span>
                      <h2 className="text-2xl font-bold text-slate-800 tracking-tight mt-2.5 font-sans">
                        Recently Viewed
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">Stays, tours, and activities you checked out recently.</p>
                    </div>
                  </div>
                  <div className="flex gap-5 overflow-x-auto pb-4 pt-1 px-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    {recentlyViewed.map((item) => (
                      <div key={item.id} className="w-72 shrink-0">
                        <DealCard 
                          {...item} 
                          isSaved={savedIds.includes(item.id)} 
                          onToggleSave={handleToggleSave} 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer Slide-out Modal for Filters */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm md:hidden">
          <div className="w-full max-w-xs bg-white h-full p-6 overflow-y-auto flex flex-col shadow-2xl animate-slide-in text-left">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <FiSliders /> Filters
              </h3>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-full cursor-pointer"
              >
                <FiX className="text-xl text-slate-500" />
              </button>
            </div>
            
            <FilterPanelContent />
            
            <div className="mt-auto pt-4 border-t border-slate-100">
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none w-full rounded-xl font-bold cursor-pointer"
              >
                Apply & View Results ({pagination.total})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TravelDeals;
