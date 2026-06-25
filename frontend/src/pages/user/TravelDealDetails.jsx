import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS, BASE_URL } from "@utils/config";
import { 
  FaStar, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaUserPlus, 
  FaBookmark, 
  FaShareAlt, 
  FaCheck, 
  FaTimes, 
  FaArrowLeft
} from "react-icons/fa";
import { FiMapPin, FiBookmark, FiShare2, FiCalendar } from "react-icons/fi";

const TravelDealDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedDeals, setRelatedDeals] = useState([]);

  useEffect(() => {
    setLoading(true);
    // Fetch details
    axios.get(API_PATHS.LISTING.GET_BY_ID(id))
      .then((res) => {
        if (res.data.success && res.data.data) {
          const item = res.data.data;
          let imageUrl = item.listingImage;
          if (imageUrl && !imageUrl.startsWith("http")) {
            imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
          }

          const discountPercent = item.offerPrice && item.price
            ? Math.round(((item.price - item.offerPrice) / item.price) * 100)
            : 0;

          const mapped = {
            id: item._id,
            name: item.partnerId?.name || "Special Deal",
            location: `${item.city || "Various"}, ${item.country || ""}`,
            rating: item.rating || 4.5,
            reviewsCount: `${(item.rating || 4.5) * 40} reviews`,
            badge: discountPercent > 0 ? `Save ${discountPercent}%` : "Save $100+",
            price: item.price || 0,
            offerPrice: item.offerPrice || item.price || 0,
            duration: item.duration || "",
            overview: item.overview || "",
            listingImage: imageUrl || "",
            gallery: (item.gallery && item.gallery.length > 0) ? item.gallery.map(url => {
              if (url && !url.startsWith("http")) {
                return url.startsWith("/") ? `${BASE_URL}${url}` : `${BASE_URL}/${url}`;
              }
              return url;
            }) : [],
            itinerary: item.travelDetails?.itinerary || [],
            inclusions: item.travelDetails?.inclusions || [],
            exclusions: item.travelDetails?.exclusions || []
          };
          setDeal(mapped);
        } else {
          setDeal(null);
        }
      })
      .catch((err) => {
        console.warn("Failed fetching listing details:", err);
        setDeal(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    // Load related items
    axios.get(API_PATHS.LISTING.GET_ALL, { params: { category: "travel", status: "Published" } })
      .then((res) => {
        const listings = res.data.data || [];
        const mappedListings = listings
          .filter(item => item._id !== id)
          .map(item => {
            let imageUrl = item.listingImage;
            if (imageUrl && !imageUrl.startsWith("http")) {
              imageUrl = imageUrl.startsWith("/") ? `${BASE_URL}${imageUrl}` : `${BASE_URL}/${imageUrl}`;
            }
            const discountPercent = item.offerPrice && item.price
              ? Math.round(((item.price - item.offerPrice) / item.price) * 100)
              : 0;
            return {
              id: item._id,
              name: item.partnerId?.name || "Special Deal",
              location: `${item.city || "Various"}, ${item.country || ""}`,
              rating: item.rating || 4.5,
              badge: discountPercent > 0 ? `Save ${discountPercent}%` : "Save $100+",
              image: imageUrl || "",
              desc: `${item.duration} | ${item.overview}`,
            };
          });
          
        setRelatedDeals(mappedListings.slice(0, 4));
      })
      .catch((err) => {
        console.warn("Failed loading related deals:", err);
        setRelatedDeals([]);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="bg-[#eef5f6] min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#236b72]"></span>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="bg-[#eef5f6] min-h-screen flex flex-col items-center justify-center p-4">
        <p className="text-[#0f4d54] text-lg font-bold">Deal not found</p>
        <button 
          onClick={() => navigate("/traveldeals")} 
          className="mt-4 btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl"
        >
          Back to Travel Deals
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#eef5f6] min-h-screen font-sans">
      {/* Hero Banner */}
      <div 
        className="relative w-full h-[320px] md:h-[450px] bg-cover bg-center flex items-end pb-8 md:pb-12"
        style={{ backgroundImage: `url(${deal.listingImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 relative z-10 text-white font-sans">
          <span className="inline-block bg-[#236b72] text-white text-xs font-semibold px-3 py-1 rounded-[10px] mb-3">
            {deal.badge}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3 text-white font-playfair">
            {deal.name}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-sm md:text-base text-gray-200">
            <div className="flex items-center gap-1.5">
              <FaMapMarkerAlt className="text-white" />
              <span className="font-medium">{deal.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FaStar className="text-yellow-400" />
              <span className="font-bold">{deal.rating}</span>
              <span className="text-gray-300">({deal.reviewsCount})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        {/* Back navigation option */}
        <button 
          onClick={() => navigate("/traveldeals")} 
          className="mb-6 btn btn-ghost hover:bg-slate-100 text-[#236b72] font-semibold flex items-center gap-2 cursor-pointer rounded-lg px-4 py-2 border border-slate-200 bg-white shadow-sm"
        >
          <FaArrowLeft className="text-xs" /> Back to Deals Catalog
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column (Overview, Itinerary, What's Included, Gallery) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Overview */}
            <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
              <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-4">Overview</h2>
              <p className="text-[#286f78] text-sm md:text-base leading-relaxed mb-6">
                {deal.overview}
              </p>
              
              {/* Duration Box */}
              {deal.duration && (
                <div className="bg-[#eef5f6] border border-[#c6d7db] rounded-2xl p-4 flex items-center gap-3.5 w-fit">
                  <div className="bg-[#236b72]/10 p-2.5 rounded-xl text-[#236b72]">
                    <FiCalendar className="text-xl stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-[#0f4d54] text-[10px] font-bold uppercase tracking-wider">Duration</p>
                    <p className="text-[#236b72] text-sm md:text-base font-bold">{deal.duration}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Daily Itinerary */}
            {deal.itinerary && deal.itinerary.length > 0 && (
              <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
                <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Daily Itinerary</h2>
                <div className="space-y-6 relative before:absolute before:inset-y-2 before:left-[19px] before:w-[2px] before:bg-[#c6d7db]">
                  {deal.itinerary.map((day, idx) => (
                    <div key={day.id || idx} className="flex gap-4 relative">
                      <div className="bg-[#236b72] text-white text-xs font-bold w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm z-10">
                        D{day.id || (idx + 1)}
                      </div>
                      <div className="pt-1">
                        <h3 className="text-base font-bold text-[#0f4d54] mb-1">
                          {day.title}
                        </h3>
                        <p className="text-[#286f78] text-sm leading-relaxed">
                          {day.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* What's Included */}
            {((deal.inclusions && deal.inclusions.length > 0) || (deal.exclusions && deal.exclusions.length > 0)) && (
              <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
                <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">What's Included</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Inclusions */}
                  {deal.inclusions && deal.inclusions.length > 0 && (
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-[#236b72] rounded-full inline-block"></span>
                        Inclusions
                      </h3>
                      <ul className="space-y-3">
                        {deal.inclusions.map((inc, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-[#286f78]">
                            <FaCheck className="text-green-600 mt-1 shrink-0 text-xs" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Exclusions */}
                  {deal.exclusions && deal.exclusions.length > 0 && (
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-[#e74c3c] rounded-full inline-block"></span>
                        Exclusions
                      </h3>
                      <ul className="space-y-3">
                        {deal.exclusions.map((exc, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-[#286f78]">
                            <FaTimes className="text-red-500 mt-1 shrink-0 text-xs" />
                            <span>{exc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Gallery */}
            {deal.gallery && deal.gallery.length > 0 && (
              <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
                <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {deal.gallery.map((img, idx) => (
                    <div key={idx} className="aspect-square overflow-hidden rounded-[20px] shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-[1.03] cursor-pointer border border-slate-100">
                      <img 
                        src={img} 
                        alt={`Gallery ${idx + 1}`} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=400&fit=crop";
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column (Sidebar Booking Card & Plan It Together Box) */}
          <div className="space-y-6 lg:sticky lg:top-6">
            
            {/* Price & Call Box */}
            <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 pb-8 shadow-sm">
              <p className="text-[#286f78] text-xs font-semibold uppercase tracking-wider mb-1">Starting from</p>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-extrabold text-[#0f4d54]">${deal.offerPrice}</span>
                {deal.price > deal.offerPrice && (
                  <span className="text-base text-gray-400 line-through">${deal.price}</span>
                )}
              </div>
              <p className="text-[#286f78] text-xs font-medium mb-6">per person</p>
              
              <div className="space-y-3">
                <button className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-sm font-semibold rounded-xl h-12 w-full flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow transition-all duration-200">
                  <FaPhone className="text-sm rotate-90" /> Call a Travel Expert
                </button>
                
                <button className="btn bg-transparent hover:bg-[#236b72]/5 border border-[#236b72] text-[#236b72] text-sm font-semibold rounded-xl h-12 w-full flex items-center justify-center gap-2 cursor-pointer transition-all duration-200">
                  <FaUserPlus className="text-sm" /> Invite a Travel Buddy
                </button>
                
                <div className="flex items-center gap-3 pt-1">
                  <button className="btn bg-transparent hover:bg-slate-50 border border-[#c6d7db] text-[#236b72] hover:text-[#1a5359] rounded-xl h-11 flex-1 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer">
                    <FiBookmark className="text-base" /> Save
                  </button>
                  <button className="btn bg-transparent hover:bg-slate-50 border border-[#c6d7db] text-[#236b72] hover:text-[#1a5359] rounded-xl h-11 flex-1 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer">
                    <FiShare2 className="text-base" /> Share
                  </button>
                </div>
              </div>

              {/* Checkmark List */}
              <div className="border-t border-[#c6d7db]/70 mt-6 pt-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-[#286f78] font-medium">
                  <FaCheck className="text-[#236b72] shrink-0" />
                  <span>Free cancellation until 24 hours</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#286f78] font-medium">
                  <FaCheck className="text-[#236b72] shrink-0" />
                  <span>No prepayment needed</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#286f78] font-medium">
                  <FaCheck className="text-[#236b72] shrink-0" />
                  <span>Best price guarantee</span>
                </div>
              </div>
            </div>

            {/* Let's Plan It Together Box */}
            <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 shadow-sm">
              <h3 className="text-[#0f4d54] text-lg font-bold mb-6">Let's Plan It Together</h3>
              
              <div className="space-y-6">
                
                {/* Step 1 */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 shrink-0 bg-[#eef5f6] rounded-2xl flex items-center justify-center border border-[#c6d7db]/40">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="4" y="8" width="32" height="24" rx="2" fill="white" stroke="#236B72" strokeWidth="1.5"/>
                      <line x1="4" y1="14" x2="36" y2="14" stroke="#236B72" strokeWidth="1.5"/>
                      <circle cx="7" cy="11" r="1" fill="#236B72"/>
                      <circle cx="10" cy="11" r="1" fill="#236B72"/>
                      <circle cx="13" cy="11" r="1" fill="#236B72"/>
                      <circle cx="28" cy="24" r="5" fill="#eef5f6" stroke="#e67e22" strokeWidth="1.5"/>
                      <line x1="31.5" y1="27.5" x2="37" y2="33" stroke="#e67e22" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f4d54] mb-0.5"># 01</p>
                    <p className="text-[#286f78] text-[11px] leading-relaxed">
                      Explore the trip that excites you and see what fits your travel vibe.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 shrink-0 bg-[#eef5f6] rounded-2xl flex items-center justify-center border border-[#c6d7db]/40">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="20" cy="14" r="5" fill="#f39c12" opacity="0.8"/>
                      <path d="M12 28C12 23.5817 15.5817 20 20 20C24.4183 20 28 23.5817 28 28" stroke="#236B72" strokeWidth="1.5" strokeLinecap="round"/>
                      <rect x="25" y="6" width="10" height="10" rx="2" fill="white" stroke="#236B72" strokeWidth="1"/>
                      <text x="28" y="14" fill="#236B72" fontSize="8" fontWeight="bold" fontFamily="sans-serif">?</text>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f4d54] mb-0.5"># 02</p>
                    <p className="text-[#286f78] text-[11px] leading-relaxed">
                      Connect with our travel expert to personalize the experience your way.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 shrink-0 bg-[#eef5f6] rounded-2xl flex items-center justify-center border border-[#c6d7db]/40">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="10" y="8" width="20" height="26" rx="2" fill="white" stroke="#236B72" strokeWidth="1.5"/>
                      <rect x="16" y="5" width="8" height="4" rx="1" fill="#eef5f6" stroke="#236B72" strokeWidth="1.2"/>
                      <line x1="14" y1="15" x2="26" y2="15" stroke="#c6d7db" strokeWidth="1.5"/>
                      <line x1="14" y1="20" x2="24" y2="20" stroke="#c6d7db" strokeWidth="1.5"/>
                      <line x1="14" y1="25" x2="22" y2="25" stroke="#c6d7db" strokeWidth="1.5"/>
                      <rect x="23" y="27" width="9" height="7" rx="1.5" fill="#e74c3c" opacity="0.9"/>
                      <circle cx="25" cy="29" r="0.8" fill="white"/>
                      <circle cx="27.5" cy="29" r="0.8" fill="white"/>
                      <circle cx="30" cy="29" r="0.8" fill="white"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f4d54] mb-0.5"># 03</p>
                    <p className="text-[#286f78] text-[11px] leading-relaxed">
                      Get a tailored quote designed around your plans and preferences.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 shrink-0 bg-[#eef5f6] rounded-2xl flex items-center justify-center border border-[#c6d7db]/40">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="20" y="16" width="14" height="18" rx="2" fill="white" stroke="#236B72" strokeWidth="1.5"/>
                      <line x1="20" y1="21" x2="34" y2="21" stroke="#236B72" strokeWidth="1"/>
                      <path d="M23 16V13C23 11.5 24.5 11.5 25 11.5H29C29.5 11.5 31 11.5 31 13V16" stroke="#236B72" strokeWidth="1.2"/>
                      <path d="M12 12C9.5 12 7 14 7 17C7 21 12 25 12 25C12 25 17 21 17 17C17 14 14.5 12 12 12Z" fill="#eef5f6" stroke="#e67e22" strokeWidth="1.5"/>
                      <path d="M10 16.5L11.5 18L14.5 15" stroke="#e67e22" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0f4d54] mb-0.5"># 04</p>
                    <p className="text-[#286f78] text-[11px] leading-relaxed">
                      Confirm your journey easily with our consultant over a quick call.
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* You may also like Section */}
        {relatedDeals && relatedDeals.length > 0 && (
          <div className="mt-16 border-t border-[#c6d7db]/50 pt-12">
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f4d54] font-playfair mb-8">
              You may also like
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedDeals.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => {
                    navigate(`/traveldeals/${item.id}`);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="bg-white rounded-[24px] border border-[#c6d7db] p-4 flex flex-col h-full hover:shadow-md transition-shadow duration-200 cursor-pointer"
                >
                  {/* Image Container */}
                  <div className="relative w-full h-44 rounded-[18px] overflow-hidden mb-4 shrink-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop";
                      }}
                    />
                    <span className="absolute top-3 left-3 bg-[#236b72] text-white text-xs font-semibold px-3 py-1 rounded-[10px]">
                      {item.badge}
                    </span>
                  </div>
                  
                  {/* Card Content */}
                  <div className="flex flex-col flex-1">
                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mb-2 text-[#236b72]">
                      <FaStar className="text-sm" />
                      <span className="text-sm font-bold">{item.rating}</span>
                    </div>
                    
                    {/* Title */}
                    <h4 className="font-bold text-[#0f4d54] text-base leading-tight mb-2 tracking-tight line-clamp-2">
                      {item.name}
                    </h4>
                    
                    {/* Location */}
                    <div className="flex items-center gap-1.5 text-[#236b72] text-xs mb-2">
                      <FiMapPin className="text-sm shrink-0" />
                      <span className="font-medium truncate">{item.location}</span>
                    </div>
                    
                    {/* Description */}
                    <p className="text-[11px] text-[#286f78] mb-4 line-clamp-2">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelDealDetails;