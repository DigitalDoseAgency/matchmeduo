import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router";
import axios from "axios";
import { API_PATHS, BASE_URL } from "@utils/config";
import useUserStore from "@stores/user-store";
import toast from "react-hot-toast";
import { 
  FaStar, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaUserPlus, 
  FaBookmark, 
  FaCheck, 
  FaTimes, 
  FaArrowLeft,
  FaArrowRight,
  FaWifi,
  FaCoffee,
  FaUtensils,
  FaGamepad,
  FaCar,
  FaDumbbell,
  FaSwimmer,
  FaSpa,
  FaClock,
  FaRegCalendarAlt,
  FaHeart
} from "react-icons/fa";
import { FiMapPin, FiBookmark, FiShare2, FiCalendar, FiHeart } from "react-icons/fi";

const TravelDealDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedDeals, setRelatedDeals] = useState([]);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [buddies, setBuddies] = useState([]);
  const [loadingBuddies, setLoadingBuddies] = useState(false);
  const [invitedBuddies, setInvitedBuddies] = useState({});
  const [buddySearchQuery, setBuddySearchQuery] = useState("");

  const { user, accessToken, isAuthenticated } = useUserStore();

  // Reviews and Rating states
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [isReviewEligible, setIsReviewEligible] = useState(false);
  const [isVerifiedLead, setIsVerifiedLead] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    review: "",
    images: []
  });
  const [reviewImagesPreviews, setReviewImagesPreviews] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [inquiryStep, setInquiryStep] = useState(1);
  const [inquiryForm, setInquiryForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    travelDates: "",
    travelersCount: "",
    budgetRange: "",
    message: ""
  });
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState("");
  const [inquiryError, setInquiryError] = useState("");

  // Restore draft or auto-fill user details on mount/load
  useEffect(() => {
    if (!id) return;
    
    const draftStr = localStorage.getItem(`inquiry_draft_${id}`);
    if (draftStr) {
      try {
        const draft = JSON.parse(draftStr);
        if (draft && draft.formData) {
          setInquiryForm(draft.formData);
          setInquiryStep(draft.currentStep || 1);
          return;
        }
      } catch (e) {
        console.warn("Failed to restore inquiry draft:", e);
      }
    }

    if (user) {
      setInquiryForm({
        fullName: `${user.firstname || ""} ${user.lastname || ""}`.trim(),
        email: user.email || "",
        phone: user.number || "",
        travelDates: "",
        travelersCount: "",
        budgetRange: "",
        message: ""
      });
    }
  }, [user, id]);

  // Debounced auto-save to local storage
  useEffect(() => {
    if (!id || !deal) return;
    const timer = setTimeout(() => {
      const draft = {
        listingId: id,
        formData: inquiryForm,
        currentStep: inquiryStep,
        timestamp: Date.now()
      };
      localStorage.setItem(`inquiry_draft_${id}`, JSON.stringify(draft));
    }, 1000); // 1s debounce

    return () => clearTimeout(timer);
  }, [inquiryForm, inquiryStep, id, deal]);

  // Track Inquiry Form View (once per listing load)
  useEffect(() => {
    if (id && deal) {
      const visitorId = localStorage.getItem("b2b_visitor_id") || "guest_" + Math.random().toString(36).substring(2);
      axios.post(API_PATHS.LEAD.TRACK_ANALYTICS, {
        listingId: id,
        visitorId,
        event: "form_view"
      }).catch(err => console.warn("Failed to track form_view:", err));
    }
  }, [id, deal]);

  const handleNextStep1 = () => {
    setInquiryError("");
    if (!inquiryForm.fullName.trim()) {
      setInquiryError("Full name is required.");
      toast.error("Full name is required.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inquiryForm.email)) {
      setInquiryError("Please enter a valid email address.");
      toast.error("Please enter a valid email address.");
      return;
    }
    const phoneRegex = /^[+]*[0-9\s\-()]{7,15}$/;
    if (!phoneRegex.test(inquiryForm.phone)) {
      setInquiryError("Please enter a valid phone number.");
      toast.error("Please enter a valid phone number.");
      return;
    }

    setInquiryStep(2);
    const visitorId = localStorage.getItem("b2b_visitor_id") || "guest_" + Math.random().toString(36).substring(2);
    axios.post(API_PATHS.LEAD.TRACK_ANALYTICS, {
      listingId: id,
      visitorId,
      event: "step1_complete"
    }).catch(err => console.warn("Failed to track step1_complete:", err));
  };

  const handleNextStep2 = () => {
    setInquiryError("");
    if (!inquiryForm.message.trim()) {
      setInquiryError("Message is required.");
      toast.error("Message is required.");
      return;
    }

    setInquiryStep(3);
    const visitorId = localStorage.getItem("b2b_visitor_id") || "guest_" + Math.random().toString(36).substring(2);
    axios.post(API_PATHS.LEAD.TRACK_ANALYTICS, {
      listingId: id,
      visitorId,
      event: "step2_complete"
    }).catch(err => console.warn("Failed to track step2_complete:", err));
  };

  const handleInquirySubmit = async (e) => {
    if (e) e.preventDefault();
    setInquirySuccess("");
    setInquiryError("");

    setSubmittingInquiry(true);

    try {
      const visitorId = localStorage.getItem("b2b_visitor_id") || "guest_" + Math.random().toString(36).substring(2);
      const payload = {
        listingId: id,
        fullName: inquiryForm.fullName.trim(),
        email: inquiryForm.email.trim(),
        phone: inquiryForm.phone.trim(),
        message: inquiryForm.message.trim(),
        travelDates: inquiryForm.travelDates ? inquiryForm.travelDates.trim() : undefined,
        travelersCount: inquiryForm.travelersCount ? Number(inquiryForm.travelersCount) : undefined,
        budgetRange: inquiryForm.budgetRange ? inquiryForm.budgetRange.trim() : undefined,
        visitorId
      };

      const config = {};
      const token = document.cookie.split("; ").find(row => row.startsWith("accessToken="))?.split("=")[1] || accessToken;
      if (token) {
        config.headers = { Authorization: `Bearer ${token}` };
      }

      await axios.post(API_PATHS.LEAD.CREATE, payload, config);
      setInquirySuccess("Your inquiry has been successfully sent to our travel experts!");
      toast.success("Inquiry submitted successfully!");
      
      // Clear draft on success
      localStorage.removeItem(`inquiry_draft_${id}`);
    } catch (err) {
      console.error("Inquiry submission error:", err);
      const errMsg = err.response?.data?.message || "Failed to send inquiry. Please try again.";
      setInquiryError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmittingInquiry(false);
    }
  };

  // Fetch saved status for this listing
  useEffect(() => {
    if (isAuthenticated && accessToken && id) {
      axios.get(API_PATHS.LISTING.GET_SAVED_ALL, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      .then((res) => {
        if (res.data.success) {
          const savedList = res.data.data || [];
          setIsSaved(savedList.some(item => item.id === id));
        }
      })
      .catch((err) => console.error("Error loading saved listings state:", err));
    } else {
      setIsSaved(false);
    }
  }, [id, isAuthenticated, accessToken]);

  // Handle save / unsave action with optimistic updates
  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to save listings.");
      navigate("/auth", { state: { redirectTo: `/traveldeals/${id}` } });
      return;
    }

    const prevSaved = isSaved;
    setIsSaved(!isSaved); // Optimistic Update

    try {
      if (prevSaved) {
        const res = await axios.delete(API_PATHS.LISTING.SAVE(id), {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (res.data.success) {
          toast.success("Removed from saved listings");
        } else {
          setIsSaved(prevSaved);
          toast.error("Failed to remove listing");
        }
      } else {
        const res = await axios.post(API_PATHS.LISTING.SAVE(id), {}, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (res.data.success) {
          toast.success("Saved to your listings!");
        } else {
          setIsSaved(prevSaved);
          toast.error("Failed to save listing");
        }
      }
    } catch (error) {
      console.error("Error toggling save:", error);
      setIsSaved(prevSaved);
      toast.error("Error occurred while saving");
    }
  };

  const handleOpenInviteModal = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to invite a buddy.");
      navigate("/auth", { state: { redirectTo: `/traveldeals/${id}` } });
      return;
    }
    setIsInviteModalOpen(true);
    setLoadingBuddies(true);
    try {
      // Fetch follower/following list
      const resRelations = await axios.get(API_PATHS.USER.GET_FOLLOWER_FOLLOWING, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      // Fetch favorites
      const resFavorites = await axios.get(API_PATHS.USER.GET_FAVOURITE_BUDDY, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      const followers = resRelations.data?.followers || [];
      const followings = resRelations.data?.followings || [];
      const favorites = resFavorites.data?.data?.favorites || [];

      // Combine and filter unique users
      const allBuddiesMap = {};
      [...followers, ...followings, ...favorites].forEach(buddy => {
        if (buddy && buddy._id && buddy._id !== user._id) {
          allBuddiesMap[buddy._id] = buddy;
        }
      });

      setBuddies(Object.values(allBuddiesMap));
    } catch (err) {
      console.error("Error loading buddies:", err);
      toast.error("Failed to load your buddies list.");
    } finally {
      setLoadingBuddies(false);
    }
  };

  const handleCloseInviteModal = () => {
    setIsInviteModalOpen(false);
    setBuddySearchQuery("");
  };

  const handleSendInvite = async (buddyId, buddyName) => {
    try {
      setInvitedBuddies(prev => ({ ...prev, [buddyId]: "sending" }));
      const res = await axios.post(API_PATHS.LISTING_REQUEST.CREATE, {
        receiverId: buddyId,
        listingId: id
      }, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      
      if (res.data.success) {
        toast.success(`Invitation sent to ${buddyName}!`);
        setInvitedBuddies(prev => ({ ...prev, [buddyId]: "sent" }));
      } else {
        toast.error("Failed to send invitation.");
        setInvitedBuddies(prev => ({ ...prev, [buddyId]: null }));
      }
    } catch (error) {
      console.error("Error sending invite:", error);
      const errMsg = error.response?.data?.message || "Failed to send invitation.";
      toast.error(errMsg);
      setInvitedBuddies(prev => ({ ...prev, [buddyId]: null }));
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: deal?.name || "Travel Deal",
      text: `Check out this amazing travel deal on MatchMeDuo: ${deal?.overview || ""}`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        toast.success("Page shared successfully!");
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error sharing:", error);
          copyToClipboard();
        }
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        toast.success("Link copied to clipboard!");
      })
      .catch((err) => {
        console.error("Failed to copy link:", err);
        toast.error("Failed to copy link.");
      });
  };

  // Fetch reviews and eligibility status
  const fetchReviews = () => {
    setReviewsLoading(true);
    axios.get(`/api/v1/reviews/listing/${id}`)
      .then(res => {
        if (res.data.success) {
          setReviews(res.data.data);
        }
      })
      .catch(err => console.error("Error fetching reviews:", err))
      .finally(() => setReviewsLoading(false));
  };

  useEffect(() => {
    if (id) {
      fetchReviews();

      // Check review eligibility
      if (isAuthenticated && accessToken) {
        axios.get(`/api/v1/reviews/eligibility/${id}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        .then(res => {
          if (res.data.success) {
            setIsReviewEligible(res.data.isEligible);
            setIsVerifiedLead(res.data.isVerifiedLead);
          }
        })
        .catch(err => console.error("Error checking review eligibility:", err));
      }
    }
  }, [id, isAuthenticated, accessToken]);

  const handleHelpfulClick = async (reviewId) => {
    if (!isAuthenticated) {
      toast.error("Please log in to vote.");
      navigate("/auth", { state: { redirectTo: `/traveldeals/${id}` } });
      return;
    }

    try {
      const res = await axios.post(`/api/v1/reviews/${reviewId}/helpful`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (res.data.success) {
        setReviews(prev => prev.map(r => {
          if (r.id === reviewId) {
            return {
              ...r,
              helpfulCount: res.data.helpfulCount,
              helpfulVotes: res.data.userVoted 
                ? [...r.helpfulVotes, user?._id] 
                : r.helpfulVotes.filter(v => v !== user?._id)
            };
          }
          return r;
        }));
        toast.success(res.data.userVoted ? "Review marked helpful!" : "Removed helpful vote");
      }
    } catch (error) {
      console.error("Error toggling helpful vote:", error);
      toast.error("Failed to submit vote");
    }
  };

  const handleReviewImagesChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + reviewForm.images.length > 5) {
      toast.error("You can upload a maximum of 5 images.");
      return;
    }

    setReviewForm(prev => ({
      ...prev,
      images: [...prev.images, ...files]
    }));

    const filePreviews = files.map(file => URL.createObjectURL(file));
    setReviewImagesPreviews(prev => [...prev, ...filePreviews]);
  };

  const handleRemoveReviewImage = (idx) => {
    setReviewForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx)
    }));
    setReviewImagesPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!reviewForm.title.trim()) {
      setReviewError("Please provide a review title.");
      return;
    }
    if (!reviewForm.review.trim()) {
      setReviewError("Please write some review details.");
      return;
    }

    setSubmittingReview(true);
    try {
      const formData = new FormData();
      formData.append("listingId", id);
      formData.append("rating", reviewForm.rating);
      formData.append("title", reviewForm.title.trim());
      formData.append("review", reviewForm.review.trim());
      reviewForm.images.forEach(image => {
        formData.append("images", image);
      });

      const res = await axios.post("/api/v1/reviews", formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "multipart/form-data"
        }
      });

      if (res.data.success) {
        setReviewSuccess("Thank you! Your review has been submitted and is pending moderator approval.");
        toast.success("Review submitted for moderation!");
        setReviewForm({
          rating: 5,
          title: "",
          review: "",
          images: []
        });
        setReviewImagesPreviews([]);
        setIsReviewEligible(false);
        // Refresh rating info
        axios.get(API_PATHS.LISTING.GET_BY_ID(id)).then(resDeal => {
          if (resDeal.data.success && resDeal.data.data) {
            const freshDeal = resDeal.data.data;
            setDeal(prev => ({
              ...prev,
              rating: freshDeal.rating || 0,
              reviewsCount: `${freshDeal.reviewCount || 0} reviews`,
              ratingDistribution: freshDeal.ratingDistribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
            }));
          }
        }).catch(() => {});
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      const msg = err.response?.data?.message || "Failed to submit review. Please try again.";
      setReviewError(msg);
      toast.error(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    
    // Unique browser visitor tracking
    const getVisitorId = () => {
      let visitorId = localStorage.getItem("b2b_visitor_id");
      if (!visitorId) {
        visitorId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        localStorage.setItem("b2b_visitor_id", visitorId);
      }
      return visitorId;
    };

    const visitorId = getVisitorId();

    // Fetch details
    axios.get(API_PATHS.LISTING.GET_BY_ID(id), { params: { visitorId } })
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
            category: item.category,
            location: `${item.city || "Various"}, ${item.country || ""}`,
            rating: item.rating || 0,
            reviewsCount: `${item.reviewCount || 0} reviews`,
            leadCount: item.leadCount || 0,
            ratingDistribution: item.ratingDistribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
            badge: discountPercent > 0 ? `Save ${discountPercent}%` : "Save $100+",
            popularBadge: item.popularBadge || null,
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
            partnerName: item.partnerId?.name || "Special Deal",
            partnerStatus: item.partnerId?.status || "Pending",
            partnerPhone: item.partnerId?.phone || "18001234567",

            // Category-specific details
            travelDetails: item.travelDetails || null,
            hotelDetails: item.hotelDetails || null,
            restaurantDetails: item.restaurantDetails || null,
            activityDetails: item.activityDetails || null
          };
          setDeal(mapped);
          setActiveGalleryIndex(0); // Reset carousel active index

          // Record view tracking analytics (logs to RecentlyViewed, updates preferences)
          const viewConfig = {};
          if (accessToken) {
            viewConfig.headers = { Authorization: `Bearer ${accessToken}` };
          }
          axios.post(API_PATHS.LISTING.LOG_VIEW(item._id), {}, viewConfig)
            .catch((err) => console.warn("Failed to log listing view:", err));
          
          // Record click analytics if we came from a search query
          const searchOrigin = location.state?.searchOrigin || "";
          if (searchOrigin) {
            axios.post(API_PATHS.LISTING.RECORD_CLICK, {
              listingId: item._id,
              query: searchOrigin
            }).catch((err) => console.error("Failed to record click analytics:", err));
          }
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
    if (!deal?.category) return;

    // Load similar listings via personalization API
    const config = {};
    if (accessToken) {
      config.headers = { Authorization: `Bearer ${accessToken}` };
    }

    axios.get(`${API_PATHS.PERSONALIZATION}?listingId=${id}`, config)
      .then((res) => {
        if (res.data.success && res.data.data?.similarListings) {
          setRelatedDeals(res.data.data.similarListings);
        }
      })
      .catch((err) => {
        console.warn("Failed loading similar deals:", err);
        // Fallback to original simple related items fetch if personalization API fails
        axios.get(API_PATHS.LISTING.GET_ALL, { 
          params: { 
            category: deal.category, 
            status: "active",
            limit: 5
          } 
        })
          .then((resFallback) => {
            const listings = resFallback.data.data || [];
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
          .catch(() => {
            setRelatedDeals([]);
          });
      });
  }, [id, deal?.category, accessToken]);

  const renderStars = (rating) => {
    const stars = [];
    const floorRating = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floorRating) {
        stars.push(<FaStar key={i} className="text-yellow-400 text-sm" />);
      } else if (i - 0.5 <= rating) {
        stars.push(<FaStar key={i} className="text-yellow-400/50 text-sm shrink-0" />);
      } else {
        stars.push(<FaStar key={i} className="text-gray-300 text-sm shrink-0" />);
      }
    }
    return <div className="flex gap-0.5">{stars}</div>;
  };

  // ─── CATEGORY SPECIFIC RENDERS ────────────────────────────────────────────────

  const renderTravelDetails = () => {
    const travel = deal.travelDetails;
    if (!travel) return null;

    const hasItinerary = travel.itinerary && travel.itinerary.length > 0;
    const hasInclusions = travel.inclusions && travel.inclusions.length > 0;
    const hasExclusions = travel.exclusions && travel.exclusions.length > 0;

    if (!hasItinerary && !hasInclusions && !hasExclusions) {
      return (
        <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm text-center">
          <p className="text-[#286f78] text-sm italic">No itinerary details specified for this travel package.</p>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        {/* Daily Itinerary */}
        {hasItinerary && (
          <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
            <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Daily Itinerary</h2>
            <div className="space-y-6 relative before:absolute before:inset-y-2 before:left-[19px] before:w-[2px] before:bg-[#c6d7db]">
              {travel.itinerary.map((day, idx) => (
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
        {(hasInclusions || hasExclusions) && (
          <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
            <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">What's Included</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Inclusions */}
              {hasInclusions ? (
                <div>
                  <h3 className="text-sm font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-[#236b72] rounded-full inline-block"></span>
                    Inclusions
                  </h3>
                  <ul className="space-y-3">
                    {travel.inclusions.map((inc, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#286f78]">
                        <FaCheck className="text-green-600 mt-1 shrink-0 text-xs" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-[#236b72] rounded-full inline-block"></span>
                    Inclusions
                  </h3>
                  <p className="text-[#286f78] text-xs italic">No inclusions list provided.</p>
                </div>
              )}
              
              {/* Exclusions */}
              {hasExclusions ? (
                <div>
                  <h3 className="text-sm font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-[#e74c3c] rounded-full inline-block"></span>
                    Exclusions
                  </h3>
                  <ul className="space-y-3">
                    {travel.exclusions.map((exc, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#286f78]">
                        <FaTimes className="text-red-500 mt-1 shrink-0 text-xs" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-[#e74c3c] rounded-full inline-block"></span>
                    Exclusions
                  </h3>
                  <p className="text-[#286f78] text-xs italic">No exclusions list provided.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderHotelDetails = () => {
    const hotel = deal.hotelDetails;
    if (!hotel) return null;

    const hasAmenities = hotel.amenities && hotel.amenities.length > 0;
    const hasRooms = hotel.rooms && hotel.rooms.length > 0;

    return (
      <div className="space-y-8">
        {/* Amenities */}
        <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Hotel Amenities</h2>
          {hasAmenities ? (
            <div className="flex flex-wrap gap-3">
              {hotel.amenities.map((amenity, idx) => {
                let IconComponent = FaCheck;
                const amLower = amenity.toLowerCase();
                if (amLower.includes("wifi")) IconComponent = FaWifi;
                else if (amLower.includes("coffee")) IconComponent = FaCoffee;
                else if (amLower.includes("restaurant") || amLower.includes("dining") || amLower.includes("food")) IconComponent = FaUtensils;
                else if (amLower.includes("game") || amLower.includes("lounge")) IconComponent = FaGamepad;
                else if (amLower.includes("parking") || amLower.includes("valet")) IconComponent = FaCar;
                else if (amLower.includes("gym") || amLower.includes("fitness") || amLower.includes("dumbbell")) IconComponent = FaDumbbell;
                else if (amLower.includes("pool") || amLower.includes("swim") || amLower.includes("waves")) IconComponent = FaSwimmer;
                else if (amLower.includes("spa") || amLower.includes("massage") || amLower.includes("wellness")) IconComponent = FaSpa;

                return (
                  <span key={idx} className="inline-flex items-center gap-2 bg-[#eef5f6] border border-[#c6d7db] text-[#236b72] font-semibold text-xs md:text-sm px-4 py-2.5 rounded-xl">
                    <IconComponent className="text-sm shrink-0" />
                    {amenity}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-[#286f78] text-sm italic">No amenities specified for this hotel.</p>
          )}
        </div>

        {/* Room Types */}
        <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Available Room Options</h2>
          {hasRooms ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hotel.rooms.map((room, idx) => {
                let roomImg = room.image;
                if (roomImg && !roomImg.startsWith("http")) {
                  roomImg = roomImg.startsWith("/") ? `${BASE_URL}${roomImg}` : `${BASE_URL}/${roomImg}`;
                }
                const fallbackImg = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&h=220&fit=crop";

                return (
                  <div key={idx} className="bg-white border border-[#c6d7db] rounded-2xl p-4 flex flex-col hover:shadow-md transition-shadow">
                    <div className="relative w-full h-40 rounded-xl overflow-hidden mb-3.5 shrink-0 bg-slate-100 border border-[#c6d7db]/40">
                      <img 
                        src={roomImg || fallbackImg} 
                        alt={room.type} 
                        className="w-full h-full object-cover" 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = fallbackImg;
                        }}
                      />
                    </div>
                    <div className="flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-bold text-[#0f4d54] text-base leading-tight capitalize">{room.type}</h4>
                        <span className="text-[#236b72] font-extrabold text-sm whitespace-nowrap">${room.price} / night</span>
                      </div>
                      <p className="text-[#286f78] text-xs leading-relaxed mb-4 line-clamp-3">{room.description || "No room details available."}</p>
                      <div className="mt-auto flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-semibold text-gray-500">
                        <span>Capacity</span>
                        <span className="text-[#236b72] font-bold bg-[#eef5f6] px-2.5 py-1 rounded-md">{room.capacity} Guest{room.capacity > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[#286f78] text-sm italic">No rooms listed for this hotel deal.</p>
          )}
        </div>
      </div>
    );
  };

  const renderRestaurantDetails = () => {
    const restaurant = deal.restaurantDetails;
    if (!restaurant) return null;

    const hasHours = restaurant.openingHours && restaurant.openingHours.length > 0;
    const hasMenu = restaurant.menuHighlights && restaurant.menuHighlights.length > 0;

    return (
      <div className="space-y-8">
        {/* Opening Hours */}
        <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Opening Hours</h2>
          {hasHours ? (
            <div className="space-y-3.5 max-w-md">
              {restaurant.openingHours.map((hours, idx) => (
                <div key={idx} className="flex justify-between items-start gap-4 pb-3 border-b border-[#c6d7db]/40 last:border-b-0">
                  <span className="text-sm font-bold text-[#0f4d54] flex items-center gap-2">
                    <FaClock className="text-[#236b72] text-xs shrink-0" />
                    {hours.days}
                  </span>
                  <div className="text-right space-y-1">
                    {hours.slots && hours.slots.length > 0 ? (
                      hours.slots.map((slot, sIdx) => (
                        <span key={sIdx} className="block text-xs font-semibold text-[#286f78] bg-[#eef5f6] border border-[#c6d7db]/50 px-2.5 py-1 rounded-lg">
                          {slot.open} - {slot.close}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-red-500 font-semibold italic">Closed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#286f78] text-sm italic">Opening hours not specified.</p>
          )}
        </div>

        {/* Menu Highlights */}
        <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Menu Highlights</h2>
          {hasMenu ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {restaurant.menuHighlights.map((category, idx) => (
                <div key={idx} className="bg-white border border-[#c6d7db] rounded-2xl p-5 shadow-sm">
                  <h3 className="text-base font-extrabold text-[#0f4d54] uppercase tracking-wider mb-4 border-b border-[#c6d7db]/50 pb-2">
                    {category.name}
                  </h3>
                  <div className="space-y-3.5">
                    {category.items && category.items.length > 0 ? (
                      category.items.map((item, itemIdx) => (
                        <div key={itemIdx} className="flex justify-between items-center text-sm">
                          <span className="font-semibold text-gray-700">{item.name}</span>
                          <span className="text-[#236b72] font-bold">${item.price}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#286f78] italic">No items listed in this category.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#286f78] text-sm italic">Menu details coming soon.</p>
          )}
        </div>
      </div>
    );
  };

  const renderActivityDetails = () => {
    const activity = deal.activityDetails;
    if (!activity) return null;

    const hasItinerary = activity.itinerary && activity.itinerary.length > 0;

    return (
      <div className="space-y-8">
        {/* Activity Schedule */}
        <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Activity Schedule</h2>
          {hasItinerary ? (
            <div className="space-y-6 relative before:absolute before:inset-y-2 before:left-[19px] before:w-[2px] before:bg-[#c6d7db]">
              {activity.itinerary.map((item, idx) => (
                <div key={item.id || idx} className="flex gap-4 relative">
                  <div className="bg-[#236b72] text-white text-[10px] md:text-xs font-bold px-2 py-1 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm z-10 font-sans min-w-[70px]">
                    {item.time || `Slot ${idx + 1}`}
                  </div>
                  <div className="pt-1">
                    <h3 className="text-base font-bold text-[#0f4d54] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-[#286f78] text-sm leading-relaxed mb-3">
                      {item.description}
                    </p>
                    {item.whatsIncluded && item.whatsIncluded.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0f4d54] mr-1.5">Includes:</span>
                        {item.whatsIncluded.map((includedItem, iIdx) => (
                          <span key={iIdx} className="text-[10px] font-semibold bg-[#eef5f6] border border-[#c6d7db] text-[#236b72] px-2.5 py-0.5 rounded-md">
                            {includedItem}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#286f78] text-sm italic">Schedule not specified for this activity.</p>
          )}
        </div>
      </div>
    );
  };

  const renderGallery = () => {
    if (!deal.gallery || deal.gallery.length === 0) return null;

    return (
      <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm">
        <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6">Gallery</h2>
        
        {/* Large Image Showcase with Slide Controls */}
        <div className="relative w-full h-[240px] sm:h-[320px] md:h-[400px] rounded-2xl overflow-hidden mb-4 bg-slate-100 border border-[#c6d7db]/40">
          <img 
            src={deal.gallery[activeGalleryIndex]} 
            alt={`Gallery Large ${activeGalleryIndex + 1}`} 
            className="w-full h-full object-cover transition-all duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&h=500&fit=crop";
            }}
          />
          {deal.gallery.length > 1 && (
            <>
              <button 
                onClick={() => setActiveGalleryIndex(prev => (prev === 0 ? deal.gallery.length - 1 : prev - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#236b72] rounded-full p-2.5 shadow hover:scale-105 transition-all cursor-pointer border border-[#c6d7db]/30 flex items-center justify-center w-10 h-10"
                aria-label="Previous image"
              >
                <FaArrowLeft className="text-xs" />
              </button>
              <button 
                onClick={() => setActiveGalleryIndex(prev => (prev === deal.gallery.length - 1 ? 0 : prev + 1))}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#236b72] rounded-full p-2.5 shadow hover:scale-105 transition-all cursor-pointer border border-[#c6d7db]/30 flex items-center justify-center w-10 h-10"
                aria-label="Next image"
              >
                <FaArrowRight className="text-xs" />
              </button>
            </>
          )}
        </div>

        {/* Gallery Thumbnails List */}
        {deal.gallery.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {deal.gallery.map((img, idx) => (
              <div 
                key={idx} 
                onClick={() => setActiveGalleryIndex(idx)}
                className={`w-16 h-16 sm:w-20 sm:h-20 overflow-hidden rounded-xl border-2 cursor-pointer shrink-0 transition-all ${
                  activeGalleryIndex === idx ? "border-[#236b72] scale-95 shadow-sm" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img 
                  src={img} 
                  alt={`Thumbnail ${idx + 1}`} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=100&h=100&fit=crop";
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const getUrgencySignals = () => {
    const signals = [];
    if (deal) {
      if (deal.leadCount > 0) {
        const weeklyEst = Math.max(1, Math.round(deal.leadCount * 0.25));
        signals.push(`🔥 ${weeklyEst} inquiries this week`);
      }
      if (deal.rating >= 4.5 && deal.leadCount > 5) {
        signals.push("✨ Trending Listing");
      }
      if (deal.leadCount > 10) {
        signals.push("⚡ High Conversion Listing");
      }
    }
    return signals;
  };

  // ─── MAIN COMPONENT LAYOUT ────────────────────────────────────────────────────

  if (loading || !deal) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#eef5f6]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#236b72]"></div>
      </div>
    );
  }

  const discountPercent = deal.price > deal.offerPrice
    ? Math.round(((deal.price - deal.offerPrice) / deal.price) * 100)
    : 0;

  return (
    <div className="bg-[#eef5f6] min-h-screen font-sans">
      {/* Hero Banner */}
      <div 
        className="relative w-full h-[320px] md:h-[450px] bg-cover bg-center flex items-end pb-8 md:pb-12 animate-fade-in"
        style={{ backgroundImage: `url(${deal.listingImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 relative z-10 text-white font-sans">
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="inline-block bg-[#236b72] text-white text-xs font-semibold px-3 py-1 rounded-[10px]">
              {deal.badge}
            </span>
            {deal.popularBadge && (
              <span className="inline-block bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-[10px] shadow-sm animate-pulse">
                ✨ {deal.popularBadge}
              </span>
            )}
            {deal.rating >= 4.5 && (
              <span className="inline-block bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-[10px] shadow-sm">
                ★ Highly Rated
              </span>
            )}
            {deal.partnerStatus === "Verified" && (
              <span className="inline-block bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-[10px] shadow-sm">
                ✓ Verified Partner
              </span>
            )}
            <span className="inline-block bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-[10px] shadow-sm">
              🛡 Verified Listing
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3 text-white font-playfair leading-tight">
            {deal.overview || deal.name}
          </h1>
          <div className="flex flex-wrap items-center gap-5 text-sm md:text-base text-gray-200">
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-[10px] backdrop-blur-sm">
              <span className="font-semibold text-slate-100 text-xs md:text-sm">Offered by: {deal.partnerName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FaMapMarkerAlt className="text-white" />
              <span className="font-medium">{deal.location}</span>
            </div>
            <div className="flex items-center gap-2">
              {renderStars(deal.rating)}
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
          className="mb-6 btn btn-ghost hover:bg-slate-100 text-[#236b72] font-semibold flex items-center gap-2 cursor-pointer rounded-lg px-4 py-2 border border-slate-200 bg-white shadow-sm transition-all duration-200"
        >
          <FaArrowLeft className="text-xs" /> Back to Deals Catalog
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column (Overview, Specifics, Gallery) */}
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

            {/* Dynamic Rendering of Category Details */}
            {deal.category === "travel" && renderTravelDetails()}
            {deal.category === "hotel" && renderHotelDetails()}
            {deal.category === "restaurant" && renderRestaurantDetails()}
            {deal.category === "activity" && renderActivityDetails()}

            {/* Gallery (Carousel) */}
            {deal.gallery && deal.gallery.length > 0 && renderGallery()}

          </div>

          {/* Right Column (Sidebar Booking Card & Plan It Together Box) */}
          <div className="space-y-6 lg:sticky lg:top-6">
            
            {/* Price & Call Box */}
            <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 pb-8 shadow-sm">
              <p className="text-[#286f78] text-xs font-semibold uppercase tracking-wider mb-1">Starting from</p>
              <div className="flex items-baseline flex-wrap gap-2 mb-1">
                <span className="text-3xl font-extrabold text-[#0f4d54]">₹{deal.offerPrice ? Number(deal.offerPrice).toLocaleString() : ""}</span>
                {deal.price > deal.offerPrice && (
                  <>
                    <span className="text-base text-gray-400 line-through">₹{deal.price ? Number(deal.price).toLocaleString() : ""}</span>
                    <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-0.5 rounded-md inline-block">
                      {discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="text-[#286f78] text-xs font-medium mb-6">per person</p>
              
              <div className="space-y-3">
                <a 
                  href={`tel:${deal.partnerPhone || "18001234567"}`}
                  className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-sm font-semibold rounded-xl h-12 w-full flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow transition-all duration-200"
                >
                  <FaPhone className="text-sm rotate-90" /> Call a Travel Expert
                </a>
                
                <button 
                  onClick={handleOpenInviteModal}
                  className="btn bg-transparent hover:bg-[#236b72]/5 border border-[#236b72] text-[#236b72] text-sm font-semibold rounded-xl h-12 w-full flex items-center justify-center gap-2 cursor-pointer transition-all duration-200"
                >
                  <FaUserPlus className="text-sm" /> Invite a Travel Buddy
                </button>
                
                <div className="flex items-center gap-3 pt-1">
                  <button 
                    onClick={handleToggleSave}
                    className={`btn rounded-xl h-11 flex-1 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer border ${
                      isSaved
                        ? "bg-[#236b72]/15 text-[#236b72] border-[#236b72]"
                        : "bg-white text-[#236b72] border-[#c6d7db]/80 hover:bg-slate-50"
                    }`}
                  >
                    <FiBookmark className={isSaved ? "fill-[#236b72]" : ""} />
                    {isSaved ? "Saved" : "Save"}
                  </button>
                  <button 
                    onClick={handleShare}
                    className="btn bg-transparent hover:bg-slate-50 border border-[#c6d7db] text-[#236b72] hover:text-[#1a5359] rounded-xl h-11 flex-1 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
                  >
                    <FiShare2 className="text-base" /> Share
                  </button>
                </div>
              </div>

              {/* Checkmark List */}
              <div className="border-t border-[#c6d7db]/70 mt-6 pt-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-[#27ae60] font-semibold">
                  <FaCheck className="text-[#27ae60] shrink-0" />
                  <span>Free cancellation until 24 hours</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#27ae60] font-semibold">
                  <FaCheck className="text-[#27ae60] shrink-0" />
                  <span>No prepayment needed</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#27ae60] font-semibold">
                  <FaCheck className="text-[#27ae60] shrink-0" />
                  <span>Best price guarantee</span>
                </div>
              </div>
            </div>

            {/* Guided Inquiry Card / Success State */}
            {inquirySuccess ? (
              <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm text-center space-y-5">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <FaCheck className="text-2xl" />
                </div>
                <h3 className="text-[#0f4d54] text-xl font-bold font-playfair">Inquiry Received!</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-sans font-medium">
                  Your inquiry has been successfully sent to our travel experts. Our team will contact you shortly to plan your experience.
                </p>
                
                {/* Trust Elements */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 font-semibold mt-1">
                  <span className="bg-[#eef5f6] text-[#236b72] px-2 py-0.5 rounded font-bold shrink-0">
                    ★ {deal?.rating || 0} ({deal?.reviewsCount ? deal.reviewsCount.split(" ")[0] : 0} reviews)
                  </span>
                  <span className="text-emerald-700 font-bold shrink-0">✓ Verified Deal</span>
                  {deal?.leadCount > 0 && (
                    <span className="text-slate-500 font-bold block w-full mt-1.5">
                      👥 {deal.leadCount} travelers shown interest
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div id="inquiry-form-section" className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm text-left">
                <form onSubmit={(e) => e.preventDefault()}>
                  {/* Urgency Signals */}
                  {getUrgencySignals().length > 0 && (
                    <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[10px] text-amber-800 font-bold space-y-0.5 text-center">
                      {getUrgencySignals().map((sig, idx) => (
                        <div key={idx} className="flex items-center justify-center gap-1">
                          <span>{sig}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Progress bar */}
                  <div className="mb-5 font-sans">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-400 mb-1.5">
                      <span>Step {inquiryStep} of 3</span>
                      <span className="text-[#236b72] uppercase tracking-wider font-extrabold text-[10px]">
                        {inquiryStep === 1 && "Contact Info"}
                        {inquiryStep === 2 && "Trip Details"}
                        {inquiryStep === 3 && "Confirm & Send"}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                      <div 
                        className="bg-[#236b72] h-full transition-all duration-300"
                        style={{ width: `${(inquiryStep / 3) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Step 1 Content */}
                  {inquiryStep === 1 && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Full Name</label>
                        <input 
                          type="text"
                          required
                          placeholder="Your Name"
                          value={inquiryForm.fullName || ""}
                          onChange={(e) => setInquiryForm(prev => ({ ...prev, fullName: e.target.value }))}
                          className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Email Address</label>
                        <input 
                          type="email"
                          required
                          placeholder="your.email@example.com"
                          value={inquiryForm.email || ""}
                          onChange={(e) => setInquiryForm(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Phone Number</label>
                        <input 
                          type="tel"
                          required
                          placeholder="Phone Number"
                          value={inquiryForm.phone || ""}
                          onChange={(e) => setInquiryForm(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleNextStep1}
                        className="w-full btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-xs font-semibold rounded-xl h-10 min-h-0 cursor-pointer font-bold"
                      >
                        Next: Trip Details
                      </button>
                    </div>
                  )}

                  {/* Step 2 Content */}
                  {inquiryStep === 2 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Number of Guests</label>
                          <input 
                            type="number"
                            min="1"
                            placeholder="e.g. 2"
                            value={inquiryForm.travelersCount || ""}
                            onChange={(e) => setInquiryForm(prev => ({ ...prev, travelersCount: e.target.value }))}
                            className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Budget (Optional)</label>
                          <input 
                            type="text"
                            placeholder="e.g. $1k-$2k"
                            value={inquiryForm.budgetRange || ""}
                            onChange={(e) => setInquiryForm(prev => ({ ...prev, budgetRange: e.target.value }))}
                            className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Message</label>
                        <textarea 
                          required
                          rows="3"
                          placeholder="What would you like to personalize?"
                          value={inquiryForm.message || ""}
                          onChange={(e) => setInquiryForm(prev => ({ ...prev, message: e.target.value }))}
                          className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-1">Preferred Travel Dates (Optional)</label>
                        <input 
                          type="text"
                          placeholder="e.g. Oct 2026 or Dec 15-22"
                          value={inquiryForm.travelDates || ""}
                          onChange={(e) => setInquiryForm(prev => ({ ...prev, travelDates: e.target.value }))}
                          className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setInquiryStep(1)}
                          className="btn btn-outline border-slate-200 hover:bg-slate-50 text-slate-650 text-xs font-semibold rounded-xl h-10 min-h-0 flex-1 cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handleNextStep2}
                          className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-xs font-semibold rounded-xl h-10 min-h-0 flex-1 cursor-pointer font-bold"
                        >
                          Next: Review
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3 Content */}
                  {inquiryStep === 3 && (
                    <div className="space-y-4">
                      <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl text-[11px] space-y-2">
                        <p className="font-extrabold text-slate-800 text-xs border-b border-slate-200 pb-1.5 mb-1.5">
                          Inquiry Summary
                        </p>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-bold">Deal Name:</span>
                          <span className="text-slate-700 font-bold text-right truncate max-w-[150px]">{deal?.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-bold">Category:</span>
                          <span className="text-slate-700 font-bold capitalize text-right">{deal?.category}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-bold">Starting Price:</span>
                          <span className="text-slate-900 font-extrabold text-right">₹{deal?.offerPrice ? Number(deal.offerPrice).toLocaleString() : ""}</span>
                        </div>
                        
                        <p className="font-bold text-slate-800 text-[11px] border-b border-slate-200 pb-1 pt-2">
                          Your Info
                        </p>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">Name:</span>
                          <span className="text-slate-700 font-semibold text-right truncate max-w-[130px]">{inquiryForm.fullName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">Phone:</span>
                          <span className="text-slate-700 font-semibold text-right">{inquiryForm.phone}</span>
                        </div>
                        {inquiryForm.travelDates && (
                          <div className="flex justify-between">
                            <span className="text-slate-400 font-semibold">Dates:</span>
                            <span className="text-slate-700 font-semibold text-right truncate max-w-[130px]">{inquiryForm.travelDates}</span>
                          </div>
                        )}
                        {inquiryForm.travelersCount && (
                          <div className="flex justify-between">
                            <span className="text-slate-400 font-semibold">Guests:</span>
                            <span className="text-slate-700 font-semibold text-right">{inquiryForm.travelersCount}</span>
                          </div>
                        )}
                        {inquiryForm.budgetRange && (
                          <div className="flex justify-between">
                            <span className="text-slate-400 font-semibold">Budget:</span>
                            <span className="text-slate-700 font-semibold text-right">{inquiryForm.budgetRange}</span>
                          </div>
                        )}
                      </div>

                      {inquiryError && (
                        <p className="text-red-500 text-xs bg-red-50 border border-red-200 rounded-lg p-2.5 font-medium">{inquiryError}</p>
                      )}

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setInquiryStep(2)}
                          className="btn btn-outline border-slate-200 hover:bg-slate-50 text-slate-650 text-xs font-semibold rounded-xl h-10 min-h-0 flex-1 cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handleInquirySubmit}
                          disabled={submittingInquiry}
                          className="btn bg-green-600 hover:bg-green-700 text-white border-none text-xs font-semibold rounded-xl h-10 min-h-0 flex-1 cursor-pointer disabled:opacity-50 font-bold animate-pulse"
                        >
                          {submittingInquiry ? "Sending..." : "Confirm & Send"}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* Let's Plan It Together Box */}
            <div className="bg-white rounded-[24px] border border-[#c6d7db] p-6 shadow-sm">
              <h3 className="text-[#0f4d54] text-lg font-bold mb-6 font-playfair">Let's Plan It Together</h3>
              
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
                      Explore the trip that excites you and see what fits your vibe.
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
                      <text x="28" y="14" fill="#236b72" fontSize="8" fontWeight="bold" fontFamily="sans-serif">?</text>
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
                      <line x1="14" y1="25" x2="20" y2="25" stroke="#c6d7db" strokeWidth="1.5"/>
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
                      <rect x="12" y="8" width="16" height="24" rx="2" fill="white" stroke="#236B72" strokeWidth="1.5"/>
                      <circle cx="20" cy="15" r="3" fill="#eef5f6" stroke="#236B72" strokeWidth="1.5"/>
                      <path d="M15 25C15 22.2386 17.2386 20 20 20C22.7614 20 25 22.2386 25 25" stroke="#236B72" strokeWidth="1.5"/>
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

        {/* Reviews Section */}
        <div id="reviews-section" className="bg-white rounded-[24px] border border-[#c6d7db] p-6 md:p-8 shadow-sm text-left mb-8 mt-8">
          <h2 className="text-xl md:text-2xl font-bold text-[#0f4d54] mb-6 font-serif">Customer Reviews</h2>
          
          {reviews && reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((r) => (
                <div key={r._id || r.id} className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4 mb-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#236b72]/10 flex items-center justify-center text-[#236b72] font-bold text-sm">
                        {r.userId?.firstname ? r.userId.firstname[0].toUpperCase() : "U"}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">
                          {r.userId?.firstname} {r.userId?.lastname}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-semibold">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-full px-2.5 py-0.5 text-xs font-bold">
                      <FaStar className="text-amber-500 text-[10px] -mt-0.5" />
                      <span>{r.rating}</span>
                    </div>
                  </div>
                  <h5 className="text-xs font-bold text-slate-800 mb-1 pl-1 text-left">{r.title}</h5>
                  <p className="text-slate-600 text-xs leading-relaxed pl-1 text-left">
                    {r.review}
                  </p>
                  {r.images && r.images.length > 0 && (
                    <div className="flex gap-2 mt-3 pl-1">
                      {r.images.map((img, i) => {
                        let imgUrl = img;
                        if (imgUrl && !imgUrl.startsWith("http")) {
                          imgUrl = imgUrl.startsWith("/") ? `${BASE_URL}${imgUrl}` : `${BASE_URL}/${imgUrl}`;
                        }
                        return (
                          <img 
                            key={i} 
                            src={imgUrl} 
                            alt={`Review Attachment ${i+1}`} 
                            className="w-14 h-14 rounded-lg object-cover border border-slate-200" 
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 space-y-4">
              <p className="text-[#286f78] text-sm italic">
                No reviews yet. Be the first to share your experience!
              </p>
              {!isReviewEligible && (
                <button
                  onClick={() => {
                    const el = document.getElementById("inquiry-form-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                    else window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
                  }}
                  className="btn btn-outline border-[#236b72] text-[#236b72] hover:bg-[#236b72] hover:text-white rounded-xl px-6 cursor-pointer text-xs font-bold h-10 min-h-0"
                >
                  Submit Inquiry to review
                </button>
              )}
            </div>
          )}

          {/* Write a Review Form if eligible */}
          {isReviewEligible && (
            <div id="write-review-section" className="border-t border-[#c6d7db]/50 mt-8 pt-8 text-left animate-fade-in">
              <h3 className="text-lg font-bold text-[#0f4d54] mb-4">Write a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Rating</label>
                  <select 
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                    className="select select-bordered w-full max-w-xs text-xs font-semibold rounded-xl border-[#c6d7db] bg-white text-gray-700 h-9"
                  >
                    <option value="5">5 Stars (Excellent)</option>
                    <option value="4">4 Stars (Good)</option>
                    <option value="3">3 Stars (Average)</option>
                    <option value="2">2 Stars (Poor)</option>
                    <option value="1">1 Star (Very Bad)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Review Title</label>
                  <input 
                    type="text"
                    required
                    placeholder="Summarize your experience"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full text-xs px-3.5 py-2 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 h-10"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Review Details</label>
                  <textarea 
                    required
                    rows="4"
                    placeholder="Share the details of your experience..."
                    value={reviewForm.review}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, review: e.target.value }))}
                    className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Upload Images (Optional, Max 5)</label>
                  <input 
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleReviewImagesChange}
                    className="file-input file-input-bordered w-full max-w-xs text-xs"
                  />
                  {reviewImagesPreviews.length > 0 && (
                    <div className="flex gap-2 flex-wrap mt-3">
                      {reviewImagesPreviews.map((preview, idx) => (
                        <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200">
                          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => handleRemoveReviewImage(idx)}
                            className="absolute top-0 right-0 bg-red-500 text-white rounded-bl p-1 text-[10px]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {reviewError && <p className="text-red-500 text-xs font-semibold">{reviewError}</p>}
                {reviewSuccess && <p className="text-green-600 text-xs font-semibold">{reviewSuccess}</p>}
                <button 
                  type="submit" 
                  disabled={submittingReview}
                  className="btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none text-xs font-semibold rounded-xl px-5 h-10 min-h-0 cursor-pointer disabled:opacity-50 font-bold"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* You may also like Section */}
        {relatedDeals && relatedDeals.length > 0 && (
          <div className="mt-16 border-t border-[#c6d7db]/50 pt-12">
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f4d54] font-serif mb-8 text-left">
              You may also like
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedDeals.map((item) => {
                const rCity = item.location ? item.location.split(",")[0].trim() : "Various";
                const rTitle = 
                  item.category === "travel" ? `${rCity} Paradise escape` :
                  item.category === "hotel" ? `Grand Hyatt ${rCity}` :
                  item.category === "restaurant" ? (item.location && item.location.includes("Tokyo") ? "Sukiyabashi Jiro" : item.name) :
                  (item.overview && item.overview.toLowerCase().includes("helicopter") ? "Helicopter Tour" : `${rCity} Tour`);

                const rDesc = 
                  item.category === "travel" ? `${item.duration || "7 nights"} | Flights + Hotel + Activities` :
                  item.category === "hotel" ? `Luxury Stay in ${rCity}` :
                  item.category === "restaurant" ? (item.location && item.location.includes("Tokyo") ? "World Famous Sushi experience" : "Gourmet Dining Experience") :
                  (item.overview && item.overview.toLowerCase().includes("helicopter") ? "Breathtaking Aerial Tours" : "Scenic Adventure Tour");

                return (
                  <div 
                    key={item.id} 
                    onClick={() => {
                      navigate(`/traveldeals/${item.id}`);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="bg-white rounded-3xl p-4 flex flex-col h-full shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 relative select-none cursor-pointer text-left"
                  >
                    {/* Image Container */}
                    <div className="relative w-full h-44 rounded-2xl overflow-hidden mb-3 shrink-0 bg-slate-100 border border-slate-100/40">
                      <img 
                        src={item.image} 
                        alt={rTitle} 
                        className="w-full h-full object-cover" 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=220&fit=crop";
                        }}
                      />
                      <span className="absolute top-3 left-3 bg-[#236b72] text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
                        {item.badge}
                      </span>
                    </div>
                    
                    {/* Card Content */}
                    <div className="flex flex-col flex-1 font-sans">
                      {/* Rating */}
                      <div className="flex items-center gap-1 text-[#236b72] text-xs font-extrabold mb-1.5 text-left">
                        <FaStar className="text-xs" />
                        <span>{item.rating || 4.9}</span>
                      </div>
                      
                      {/* Title */}
                      <h4 className="font-bold text-[#0f4d54] text-base leading-snug tracking-tight mb-1 truncate text-left">
                        {rTitle}
                      </h4>
                      
                      {/* Location */}
                      <div className="flex items-center gap-1 text-slate-400 text-xs mb-2 text-left">
                        <FiMapPin className="text-[#236b72] text-xs shrink-0" />
                        <span className="truncate font-medium">{item.location}</span>
                      </div>
                      
                      {/* Description */}
                      <p className="text-left text-slate-500 text-[11px] font-semibold mb-4 line-clamp-1">
                        {rDesc}
                      </p>
                      
                      {/* Actions */}
                      <div className="mt-auto flex items-center gap-3">
                        <button 
                          className="bg-[#236b72] hover:bg-[#1a5359] text-white text-xs font-semibold py-2.5 rounded-xl flex-1 text-center cursor-pointer transition-all border border-transparent shadow-sm"
                        >
                          View Details
                        </button>
                        <button 
                          className="rounded-xl w-11 h-11 border flex items-center justify-center cursor-pointer bg-white text-[#236b72] border-[#c6d7db]/80 hover:bg-slate-50"
                        >
                          <FiBookmark className="text-lg" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Invite Buddy Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl border border-[#c6d7db] shadow-2xl w-full max-w-md overflow-hidden animate-scale-up">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#236b72] to-[#0f4d54] p-5 text-white relative">
              <h3 className="text-xl font-bold font-playfair">Invite a Travel Buddy</h3>
              <p className="text-xs text-teal-100 mt-1">Share this deal with your buddies and plan your trip together!</p>
              <button 
                onClick={handleCloseInviteModal}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/35 text-white hover:scale-105 transition-all w-8 h-8 rounded-full flex items-center justify-center cursor-pointer border-none text-lg font-bold"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {/* Search Bar */}
              <div className="mb-4">
                <input 
                  type="text" 
                  placeholder="Search buddies by name..." 
                  value={buddySearchQuery}
                  onChange={(e) => setBuddySearchQuery(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 bg-slate-50 border border-[#c6d7db] rounded-xl focus:outline-none focus:border-[#236b72] text-gray-800 focus:bg-white transition-all"
                />
              </div>

              {/* Buddy List */}
              <div className="max-h-60 overflow-y-auto pr-1 space-y-3.5 scrollbar-thin">
                {loadingBuddies ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <span className="loading loading-spinner text-[#236b72] loading-md"></span>
                    <p className="text-xs text-[#286f78] mt-2 font-medium">Loading your travel network...</p>
                  </div>
                ) : buddies.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm font-semibold text-[#0f4d54]">No connections found</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-[250px] mx-auto leading-relaxed">
                      Connect with other travelers in our Discover Buddies page to start inviting them.
                    </p>
                    <button 
                      onClick={() => {
                        handleCloseInviteModal();
                        navigate("/discover");
                      }}
                      className="mt-4 btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl text-xs px-4 h-8 min-h-0 cursor-pointer font-bold"
                    >
                      Find Travel Buddies
                    </button>
                  </div>
                ) : (() => {
                  const filtered = buddies.filter(b => 
                    `${b.firstname || ""} ${b.lastname || ""}`.toLowerCase().includes(buddySearchQuery.toLowerCase())
                  );
                  if (filtered.length === 0) {
                    return <p className="text-center text-xs text-slate-400 py-6">No buddies match "{buddySearchQuery}"</p>;
                  }
                  return filtered.map(buddy => {
                    const inviteStatus = invitedBuddies[buddy._id];
                    const fullName = `${buddy.firstname || ""} ${buddy.lastname || ""}`.trim();
                    return (
                      <div key={buddy._id} className="flex items-center justify-between bg-slate-50/50 p-3 rounded-2xl border border-slate-100 hover:border-[#c6d7db]/40 hover:bg-slate-50 transition-all">
                        <div className="flex items-center gap-3">
                          <img 
                            src={buddy.profilephoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"} 
                            alt={fullName} 
                            className="w-10 h-10 rounded-full object-cover border border-[#c6d7db]/40 shrink-0" 
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100";
                            }}
                          />
                          <div>
                            <p className="text-sm font-bold text-slate-800 leading-tight">{fullName}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{buddy.country || "Worldwide"}</p>
                          </div>
                        </div>

                        <button 
                          onClick={() => handleSendInvite(buddy._id, fullName)}
                          disabled={inviteStatus === "sending" || inviteStatus === "sent"}
                          className={`btn text-xs font-bold px-3.5 h-8 min-h-0 rounded-xl cursor-pointer transition-all border ${
                            inviteStatus === "sent" 
                              ? "bg-green-50 border-green-200 text-green-600 disabled:bg-green-50 disabled:text-green-600" 
                              : inviteStatus === "sending" 
                                ? "bg-slate-100 border-slate-200 text-slate-400" 
                                : "bg-[#236b72] hover:bg-[#1a5359] border-none text-white"
                          }`}
                        >
                          {inviteStatus === "sent" ? "Invited" : inviteStatus === "sending" ? "Sending..." : "Invite"}
                        </button>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

           
          </div>
        </div>
      )}
    </div>
  );
};

export default TravelDealDetails;
