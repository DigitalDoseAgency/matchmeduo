import Hero from "@components/shared/Hero";
import { API_PATHS, BASE_URL } from "@utils/config";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { FaStar, FaMapMarkerAlt, FaBookmark, FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { FiMapPin, FiBookmark } from "react-icons/fi";
import { useSearchParams, useNavigate } from "react-router";

// ─── Fallback images mapping ──────────────────────────────────────────────────
const FALLBACK_IMAGES = {
  travel: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop",
  hotel: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&h=220&fit=crop",
  restaurant: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=220&fit=crop",
  activity: "https://images.unsplash.com/photo-1483465458175-46a4c4d74ee4?w=400&h=220&fit=crop"
};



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

// ─── Deal Card ─────────────────────────────────────────────────────────────────
const DealCard = ({ id, badge, image, rating, name, location, desc, category }) => {
  const navigate = useNavigate();
  const fallbackSrc = FALLBACK_IMAGES[category] || FALLBACK_IMAGES.travel;
  return (
    <div className="bg-white rounded-[24px] border border-[#c6d7db] p-4 flex flex-col h-full hover:shadow-md transition-shadow duration-200">
      {/* Image Container */}
      <div className="relative w-full h-48 rounded-[18px] overflow-hidden mb-4 shrink-0 font-sans">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover" 
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = fallbackSrc;
          }}
        />
        <span className="absolute top-3 left-3 bg-[#236b72] text-white text-xs font-semibold px-3 py-1 rounded-[10px]">
          {badge}
        </span>
      </div>
      
      {/* Card Content */}
      <div className="flex flex-col flex-1 font-sans">
        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <FaStar className="text-[#236b72] text-sm" />
          <span className="text-sm font-bold text-[#236b72]">{rating}</span>
        </div>
        
        {/* Name / Title */}
        <h4 className="font-bold text-[#0f4d54] text-lg leading-tight mb-2 tracking-tight line-clamp-2">
          {name}
        </h4>
        
        {/* Location */}
        <div className="flex items-center gap-1.5 text-[#236b72] text-sm mb-2">
          <FiMapPin className="text-base shrink-0" />
          <span className="font-medium truncate">{location}</span>
        </div>
        
        {/* Description */}
        <p className="text-xs text-[#286f78] mb-4 line-clamp-2 min-h-[2rem]">
          {desc}
        </p>
        
        {/* Actions */}
        <div className="mt-auto flex items-center gap-3">
          <button 
            onClick={() => navigate(`/traveldeals/${id}`)}
            className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-sm font-semibold rounded-xl h-11 min-h-0 flex-1 cursor-pointer"
          >
            View Details
          </button>
          <button className="btn bg-transparent hover:bg-slate-50 border border-[#236b72] hover:border-[#1a5359] text-[#236b72] hover:text-[#1a5359] rounded-xl w-11 h-11 min-h-0 p-0 flex items-center justify-center cursor-pointer">
            <FiBookmark className="text-lg" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Skeleton Card for Loading State ───────────────────────────────────────────
const SkeletonCard = () => (
  <div className="bg-white rounded-[24px] border border-[#c6d7db] p-4 flex flex-col h-full animate-pulse">
    <div className="w-full h-48 bg-gray-200 rounded-[18px] mb-4 shrink-0" />
    <div className="flex flex-col flex-1">
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-4 h-4 bg-gray-200 rounded-full" />
        <div className="w-8 h-3 bg-gray-200 rounded" />
      </div>
      <div className="w-3/4 h-5 bg-gray-200 rounded mb-2" />
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-4 h-4 bg-gray-200 rounded-full" />
        <div className="w-1/2 h-3 bg-gray-200 rounded" />
      </div>
      <div className="w-full h-8 bg-gray-200 rounded mb-4" />
      <div className="mt-auto flex items-center gap-3">
        <div className="flex-1 h-11 bg-gray-200 rounded-xl" />
        <div className="w-11 h-11 bg-gray-200 rounded-xl" />
      </div>
    </div>
  </div>
);

// ─── Section ───────────────────────────────────────────────────────────────────
const Section = ({ title, subtitle, items, loading, onViewMore }) => (
  <div className="mb-14">
    <div className="flex items-start justify-between mb-1">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 font-playfair">{title}</h2>
        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      </div>
      {onViewMore && (
        <button
          onClick={onViewMore}
          className="flex items-center gap-1 text-sm text-primary font-medium hover:underline whitespace-nowrap mt-1 cursor-pointer"
        >
          View More <FaArrowRight className="text-xs" />
        </button>
      )}
    </div>
    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {loading
        ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        : Array.isArray(items) && items.slice(0, 4).map((item) => <DealCard key={item.id} {...item} />)}
    </div>
  </div>
);

// ─── Page ──────────────────────────────────────────────────────────────────────
const TravelDeals = () => {
  const [heroData, setHeroData] = useState({ title: "", subtitle: "", image: "" });
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [food, setFood] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // URL search query param setup
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category");

  // Search & Sort states inside Category Details view
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  // Reset filter terms when transitioning between views
  useEffect(() => {
    setSearchTerm("");
    setSortBy("recent");
  }, [activeCategory]);

  useEffect(() => {
    // Fetch Hero CMS details
    axios
      .get(API_PATHS.HERO_CMS.GET_BY_PAGE("B2B"))
      .then((res) => setHeroData(res.data.data || {}))
      .catch(() => {});

    // Fetch dynamic Listings from MERN Backend
    axios
      .get(API_PATHS.LISTING.GET_ALL, { params: { status: "Published", limit: 100 } })
      .then((res) => {
        const listings = res.data.data || [];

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
            image: imageUrl || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop",
            rating: item.rating || 4.9,
            name: item.partnerId?.name || "Special Deal",
            location: `${item.city || "Various"}, ${item.country || ""}`,
            desc: `${item.duration} | ${item.overview}`,
            category: item.category,
            // Seeding for local sort/filters
            rawPrice: item.offerPrice || item.price || 0,
            rawRating: item.rating || 4.9,
            createdAt: item.createdAt || new Date(),
          };
        };

        const travelListings = listings.filter((l) => l.category === "travel").map(mapListing);
        const hotelListings = listings.filter((l) => l.category === "hotel").map(mapListing);
        const foodListings = listings.filter((l) => l.category === "restaurant").map(mapListing);
        const activityListings = listings.filter((l) => l.category === "activity").map(mapListing);

        // Populate listings
        setPackages(travelListings);
        setHotels(hotelListings);
        setFood(foodListings);
        setActivities(activityListings);
      })
      .catch((err) => {
        console.error("Failed to fetch listings:", err);
        setPackages([]);
        setHotels([]);
        setFood([]);
        setActivities([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Filter listings based on dynamic category
  const getActiveList = () => {
    switch (activeCategory) {
      case "travel": return packages;
      case "hotel": return hotels;
      case "restaurant": return food;
      case "activity": return activities;
      default: return [];
    }
  };

  const activeItems = getActiveList();

  const filteredItems = activeItems.filter(item => {
    const term = searchTerm.toLowerCase();
    return (
      item.name.toLowerCase().includes(term) ||
      item.location.toLowerCase().includes(term) ||
      item.desc.toLowerCase().includes(term)
    );
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === "price_low_high") return a.rawPrice - b.rawPrice;
    if (sortBy === "price_high_low") return b.rawPrice - a.rawPrice;
    if (sortBy === "rating") return b.rawRating - a.rawRating;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <>
      <Hero
        title={
          activeCategory 
            ? CATEGORY_META[activeCategory]?.title 
            : (heroData.title || "Travel Deals")
        }
        subtitle={
          activeCategory 
            ? CATEGORY_META[activeCategory]?.subtitle 
            : (heroData.subtitle || "Best rates on packages, stays, dining, and tours")
        }
        backgroundImage={heroData.image}
      />

      <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {activeCategory ? (
            // ─── Detailed Category View ──────────────────────────────────────────
            <div>
              {/* Back Button */}
              <button 
                onClick={() => setSearchParams({})} 
                className="btn btn-ghost hover:bg-slate-100 text-[#236b72] font-semibold flex items-center gap-2 mb-6 cursor-pointer rounded-lg px-4 py-2 border border-slate-200 bg-white shadow-sm"
              >
                <FaArrowLeft className="text-xs" /> Back to All Deals
              </button>

              {/* Filters & Sorting */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex items-center border border-slate-200 rounded-xl px-4 py-2 bg-white flex-1 max-w-md">
                  <svg className="w-5 h-5 text-slate-400 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    className="outline-none text-sm text-slate-600 bg-transparent w-full"
                    placeholder={`Search within ${CATEGORY_META[activeCategory]?.title}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-500">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="select select-bordered select-sm bg-white rounded-xl border-slate-200 text-sm text-slate-700 focus:outline-none"
                  >
                    <option value="recent">Recent Deals</option>
                    <option value="price_low_high">Price: Low to High</option>
                    <option value="price_high_low">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>

              {/* Grid Content */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : sortedItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sortedItems.map((item) => (
                    <DealCard key={item.id} {...item} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
                  <span className="text-5xl">🔍</span>
                  <h3 className="text-lg font-bold text-slate-800 mt-4">No deals found</h3>
                  <p className="text-sm text-slate-500 mt-1">Try modifying your search queries or clearing filters.</p>
                </div>
              )}
            </div>
          ) : (
            // ─── Main Grid (Dashboard View) ──────────────────────────────────────
            <div>
              <Section
                title="Travel Packages"
                subtitle="Curated trips with flights, hotels, and activities for hassle-free adventures."
                items={packages}
                loading={loading}
                onViewMore={() => setSearchParams({ category: "travel" })}
              />
              <Section
                title="Hotel Deals"
                subtitle="Exclusive discounts on hotels worldwide, from cozy stays to luxury resorts."
                items={hotels}
                loading={loading}
                onViewMore={() => setSearchParams({ category: "hotel" })}
              />
              <Section
                title="Food & Dining"
                subtitle="Enjoy local flavors and top dining experiences at special prices."
                items={food}
                loading={loading}
                onViewMore={() => setSearchParams({ category: "restaurant" })}
              />
              <Section
                title="Activities"
                subtitle="Adventure tours, cultural experiences, and guided activities at great deals."
                items={activities}
                loading={loading}
                onViewMore={() => setSearchParams({ category: "activity" })}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TravelDeals;
