import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "./.env") });

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = "test"; // Matches DB_NAME in utils/constant.js

const modelsDir = path.resolve(__dirname, "./src/models");

const seedDatabase = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(`${mongoUri}/${dbName}`);
    console.log("Connected successfully to database:", dbName);

    // 1. Dynamically import all model files to compile them on mongoose instance
    console.log("Loading models...");
    const files = fs.readdirSync(modelsDir);
    for (const file of files) {
      if (!file.endsWith(".js")) continue;
      const filePath = path.join(modelsDir, file);
      const fileUrl = `file://${filePath.replace(/\\/g, "/")}`;
      await import(fileUrl);
    }
    console.log(`Loaded ${mongoose.modelNames().length} models.`);

    // 2. Wipe all collections cleanly
    console.log("Clearing all collections...");
    const collections = await mongoose.connection.db.collections();
    for (const collection of collections) {
      await collection.deleteMany({});
      console.log(`Wiped collection: ${collection.collectionName}`);
    }
    console.log("Database reset complete.");

    // Retrieve references to registered models
    const Activity = mongoose.model("Activity");
    const AddOns = mongoose.model("AddOns");
    const Admin = mongoose.model("Admin");
    const AdminActivityLog = mongoose.model("AdminActivityLog");
    const Blog = mongoose.model("Blog");
    const CommunityPost = mongoose.model("CommunityPost");
    const Coupon = mongoose.model("Coupon");
    const CronLog = mongoose.model("CronLog");
    const FeaturedDestination = mongoose.model("FeaturedDestination");
    const Follow = mongoose.model("Follow");
    const Gallery = mongoose.model("Gallery");
    const HeroCMS = mongoose.model("HeroCMS");
    const InquiryAnalytics = mongoose.model("InquiryAnalytics");
    const Lead = mongoose.model("Lead");
    const Listing = mongoose.model("Listing");
    const ListingView = mongoose.model("ListingView");
    const MarketplaceAlert = mongoose.model("MarketplaceAlert");
    const Message = mongoose.model("Message");
    const MonthlyStats = mongoose.model("MonthlyStats");
    const Notification = mongoose.model("Notification");
    const NotificationPreference = mongoose.model("NotificationPreference");
    const Partner = mongoose.model("Partner");
    const RecentlyViewed = mongoose.model("RecentlyViewed");
    const Review = mongoose.model("Review");
    const SavedListing = mongoose.model("SavedListing");
    const SearchAnalytics = mongoose.model("SearchAnalytics");
    const Subscriptions = mongoose.model("Subscriptions");
    const Ticket = mongoose.model("Ticket");
    const TicketChat = mongoose.model("TicketChat");
    const Trip = mongoose.model("Trip");
    const TripRequest = mongoose.model("TripRequest");
    const User = mongoose.model("User");
    const UserPreference = mongoose.model("UserPreference");
    const UserRequest = mongoose.model("UserRequest");
    const UserSubscriptions = mongoose.model("UserSubscriptions");
    const WeeklySummary = mongoose.model("WeeklySummary");

    console.log("Seeding Phase 1: Core Configuration (Subscriptions, AddOns, Coupons)");
    
    const seededSubscriptions = await Subscriptions.create([
      {
        planName: "Basic Explorer",
        duration: "1 month",
        price: [{ currency: "INR", value: 499 }, { currency: "USD", value: 9.99 }],
        offerPrice: [{ currency: "INR", value: 299 }, { currency: "USD", value: 5.99 }],
        subText: "Perfect for casual travelers",
        benefits: ["Ad-free browsing", "Save up to 10 listings", "Community portal access"],
        isBestseller: false,
        isActive: true
      },
      {
        planName: "Premium Duo",
        duration: "3 months",
        price: [{ currency: "INR", value: 1299 }, { currency: "USD", value: 24.99 }],
        offerPrice: [{ currency: "INR", value: 999 }, { currency: "USD", value: 19.99 }],
        subText: "Most popular for couples",
        benefits: ["Unlimited listings saved", "Dedicated buddy search filters", "Priority support chat", "Exclusive partner discounts"],
        isBestseller: true,
        isActive: true
      },
      {
        planName: "Elite Globetrotter",
        duration: "1 year",
        price: [{ currency: "INR", value: 3999 }, { currency: "USD", value: 79.99 }],
        offerPrice: [{ currency: "INR", value: 2999 }, { currency: "USD", value: 59.99 }],
        subText: "Ultimate travel freedom",
        benefits: ["All Premium features", "Free monthly partner add-on", "Early access to curated deals", "Verified badge on profile"],
        isBestseller: false,
        isActive: true
      }
    ]);

    const seededAddOns = await AddOns.create([
      { name: "Super Boost", price: [{ currency: "INR", value: 199 }, { currency: "USD", value: 3.99 }] },
      { name: "Verified Badge", price: [{ currency: "INR", value: 99 }, { currency: "USD", value: 1.99 }] },
      { name: "Featured Placement", price: [{ currency: "INR", value: 499 }, { currency: "USD", value: 9.99 }] }
    ]);

    const seededCoupons = await Coupon.create([
      {
        couponName: "Welcome Discount",
        couponCode: "WELCOME10",
        discountType: "percentage",
        discountValue: 10,
        INRPrice: 0,
        USDPrice: 0,
        totalUsageLimit: 100,
        perUserLimit: 1,
        newUsersOnly: true,
        neverExpiry: true,
        isActive: true,
        usageCount: 0
      },
      {
        couponName: "Flat Festive",
        couponCode: "FESTIVE200",
        discountType: "flat",
        discountValue: 200,
        INRPrice: 200,
        USDPrice: 3,
        totalUsageLimit: 50,
        perUserLimit: 1,
        newUsersOnly: false,
        neverExpiry: false,
        startDate: new Date(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        isActive: true,
        usageCount: 0
      }
    ]);

    console.log("Seeding Phase 2: Admins & Users (with proper passwords & password hashing check)");
    
    // Hash passwords using models' pre-save hooks
    const seededAdmins = await Admin.create([
      { adminname: "SuperAdmin", email: "superadmin@matchmeduo.com", password: "admin123", role: "super_admin" },
      { adminname: "StandardAdmin", email: "admin@matchmeduo.com", password: "admin123", role: "admin" },
      { adminname: "KYCManager", email: "kyc@matchmeduo.com", password: "123456", role: "KYC_manager" },
      { adminname: "B2BManager", email: "b2b@matchmeduo.com", password: "123456", role: "B2B_manager" },
      { adminname: "ContentManager", email: "content@matchmeduo.com", password: "123456", role: "content_manager" }
    ]);

    const seededUsers = await User.create([
      {
        firstname: "John",
        lastname: "Doe",
        email: "john@matchmeduo.com",
        password: "123456",
        number: "+15550199",
        age: 28,
        gender: "male",
        country: "United States",
        passport: "US9876543",
        passportVerified: "verified",
        profilephoto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
        shortbio: "Adventure seeker, mountain climber, coffee enthusiast.",
        languages: ["English", "Spanish"],
        interests: ["trekking", "photography"],
        travelFrequency: "moderate",
        username: "johndoe",
        rewardPoints: 100,
        userSegment: "Explorer",
        verified: "verified"
      },
      {
        firstname: "Aarav",
        lastname: "Sharma",
        email: "aarav@matchmeduo.com",
        password: "123456",
        number: "+919876543210",
        age: 32,
        gender: "male",
        country: "India",
        idType: "aadhaar",
        idDoc: "https://images.unsplash.com/photo-1548013146-72479768bada",
        idDocVerified: "verified",
        passport: "IN1234567",
        passportVerified: "verified",
        profilephoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
        shortbio: "Love exploring offbeat locations in North India and beaches in South.",
        languages: ["Hindi", "English"],
        interests: ["beaches", "hiking"],
        travelFrequency: "frequent",
        username: "aaravsharma",
        rewardPoints: 250,
        userSegment: "Power User",
        verified: "verified"
      },
      {
        firstname: "Priya",
        lastname: "Patel",
        email: "priya@matchmeduo.com",
        password: "123456",
        number: "+919876543222",
        age: 25,
        gender: "female",
        country: "India",
        idType: "pan",
        idDoc: "https://images.unsplash.com/photo-1540555700478-4be289fbecef",
        idDocVerified: "pending",
        passport: "IN7654321",
        passportVerified: "pending",
        profilephoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
        shortbio: "Solo traveler looking for travel buddies!",
        languages: ["Gujarati", "English", "Hindi"],
        interests: ["museums", "roadtrips"],
        travelFrequency: "occasional",
        username: "priyapatel",
        rewardPoints: 50,
        userSegment: "New User",
        verified: "pending"
      },
      {
        firstname: "Sarah",
        lastname: "Connor",
        email: "sarah@matchmeduo.com",
        password: "123456",
        number: "+15550299",
        age: 30,
        gender: "female",
        country: "United States",
        passport: "US1234567",
        passportVerified: "verified",
        profilephoto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
        shortbio: "Backpacker and nature photographer.",
        languages: ["English"],
        interests: ["photography", "wildlife"],
        travelFrequency: "frequent",
        username: "sarahc",
        rewardPoints: 300,
        userSegment: "Ambassador",
        verified: "verified"
      }
    ]);

    console.log("Seeding Phase 3: Partners & Listings");
    
    const seededPartners = [];
    const partnerData = [
      {
        name: "Eco-Luxe Travel Partners",
        email: "partners@ecoluxe.com",
        phone: "+91 9876543210",
        website: "https://ecoluxetravel.com",
        status: "Verified",
        listings: 0
      },
      {
        name: "Himalayan Adventures Ltd",
        email: "info@himalayanadv.com",
        phone: "+91 9811122233",
        website: "https://himalayanadv.com",
        status: "Verified",
        listings: 0
      },
      {
        name: "Goa Beach Resorts Group",
        email: "contact@goabeachresorts.com",
        phone: "+91 8329998877",
        website: "https://goabeachresorts.com",
        status: "Pending",
        listings: 0
      }
    ];

    for (const pData of partnerData) {
      const partnerDoc = await Partner.create(pData);
      seededPartners.push(partnerDoc);
    }

    const partnerVerified = seededPartners[0];
    const partnerHimalayan = seededPartners[1];

    const seededListings = await Listing.create([
      {
        partnerId: partnerVerified._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80",
        country: "India",
        city: "Manali",
        rating: 4.8,
        price: 15000,
        offerPrice: 12000,
        duration: "5 Days / 4 Nights",
        overview: "Experience the winter wonderland of Manali with guided snowy treks, paragliding in Solang, and luxury valley resort stays.",
        gallery: [
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=600&q=80"
        ],
        status: "published",
        views: 120,
        uniqueViews: 90,
        saveCount: 15,
        reviewCount: 1,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
        travelDetails: {
          itinerary: [
            { title: "Arrival & Mall Road Stroll", description: "Arrive at Manali, check in to the luxury valley resort. Spend evening exploring Mall Road." },
            { title: "Solang Valley Adventures", description: "Enjoy skiing, snowboarding, and paragliding with expert guides." },
            { title: "Hadimba Temple & Local Sights", description: "Visit the historic wooden Hadimba temple and Jogini waterfalls." }
          ],
          inclusions: ["Premium resort stay", "Buffet breakfast & dinner", "Guided sightseeing tours", "All transfers"],
          exclusions: ["Flight tickets", "Adventure sport activities fees", "Lunch", "Personal tips"]
        }
      },
      {
        partnerId: partnerVerified._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
        country: "India",
        city: "Goa",
        rating: 4.0,
        price: 8000,
        offerPrice: 6500,
        duration: "Per Night",
        overview: "A luxury boutique resort in North Goa featuring private beach access, infinity pool, and world-class spa facilities.",
        gallery: [
          "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80"
        ],
        status: "published",
        views: 250,
        uniqueViews: 180,
        saveCount: 32,
        reviewCount: 1,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 },
        hotelDetails: {
          amenities: ["Free High Speed WiFi", "Infinity Pool", "Spa & Wellness Center", "Gym", "Valet Parking"],
          rooms: [
            {
              type: "Deluxe Ocean View",
              price: 8000,
              capacity: 2,
              description: "Premium king size bed with private balcony directly facing the ocean.",
              image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=600&q=80"
            },
            {
              type: "Presidential Suite",
              price: 15000,
              capacity: 3,
              description: "Extravagant suite with living space, private jacuzzi, and butler service.",
              image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80"
            }
          ]
        }
      },
      {
        partnerId: partnerVerified._id,
        category: "restaurant",
        listingImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
        country: "India",
        city: "Mumbai",
        rating: 5.0,
        price: 3000,
        offerPrice: 2400,
        duration: "Per Couple",
        overview: "A premium fine dining restaurant serving curated progressive Indian delicacies overlooking the Marine Drive skyline.",
        gallery: [
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80"
        ],
        status: "published",
        views: 85,
        uniqueViews: 70,
        saveCount: 12,
        reviewCount: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        restaurantDetails: {
          openingHours: [
            { days: "Mon - Fri", slots: [{ open: "12:00 PM", close: "11:00 PM" }] },
            { days: "Sat - Sun", slots: [{ open: "11:30 AM", close: "11:30 PM" }] }
          ],
          menuHighlights: [
            {
              name: "Signature Starters",
              items: [
                { name: "Jackfruit Galouti Kebab", price: 550 },
                { name: "Smoked Salmon Tikka", price: 890 }
              ]
            }
          ]
        }
      },
      {
        partnerId: partnerVerified._id,
        category: "activity",
        listingImage: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=600&q=80",
        country: "India",
        city: "Rishikesh",
        rating: 0,
        price: 4000,
        offerPrice: 3200,
        duration: "Full Day Session",
        overview: "Navigate thrilling river rapids (Grade III & IV) on a 16 km white water rafting expedition followed by cliff jumping.",
        gallery: [
          "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=600&q=80"
        ],
        status: "published",
        featured: false,
        views: 95,
        uniqueViews: 80,
        saveCount: 8,
        reviewCount: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        activityDetails: {
          itinerary: [
            { time: "08:30 AM", title: "Safety Instruction at Base Camp", description: "Get fitted with safety helmets, high-buoyancy life vests.", whatsIncluded: ["Safety Helmets & Life Jackets"] },
            { time: "10:00 AM", title: "Rafting Expedition Kickoff", description: "Raft down the Ganges through Roller Coaster rapids.", whatsIncluded: ["16km Rafting Boat & Oars"] }
          ]
        }
      },
      {
        partnerId: partnerHimalayan._id,
        category: "travel",
        listingImage: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80",
        country: "India",
        city: "Ladakh",
        rating: 0,
        price: 25000,
        offerPrice: 22000,
        duration: "7 Days / 6 Nights",
        overview: "A premium biking tour across the highest motorable passes, including Khardung La, Nubra Valley, and Pangong Lake.",
        gallery: [],
        status: "pending_review",
        featured: false,
        views: 12,
        uniqueViews: 10,
        saveCount: 0,
        reviewCount: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        travelDetails: {
          itinerary: [
            { title: "Leh Arrival & Acclimatization", description: "Transfer to hotel. Rest for the day to adjust to high altitude." },
            { title: "Leh to Nubra Valley", description: "Ride via Khardung La Pass. Sleep in premium camps." }
          ],
          inclusions: ["Enfield Himalayan bike rental", "Luxury camps stay"],
          exclusions: ["Flight to Leh", "Personal safety gear"]
        }
      },
      {
        partnerId: partnerHimalayan._id,
        category: "hotel",
        listingImage: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=600&q=80",
        country: "India",
        city: "Udaipur",
        rating: 0,
        price: 18000,
        offerPrice: 16000,
        duration: "Per Night",
        overview: "A royal palace heritage hotel located in the center of Lake Pichola offering luxury.",
        gallery: [],
        status: "draft",
        featured: false,
        views: 0,
        uniqueViews: 0,
        saveCount: 0,
        reviewCount: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        hotelDetails: {
          amenities: ["Historic Boat Transfers", "Fine Dining Palace Restaurant", "Royal Spa"],
          rooms: [
            {
              type: "Royal Lake View Room",
              price: 18000,
              capacity: 2,
              description: "Rooms adorned with authentic Mewari frescoes.",
              image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=600&q=80"
            }
          ]
        }
      }
    ]);

    // Update listings count for partners
    for (const partnerDoc of seededPartners) {
      partnerDoc.listings = await Listing.countDocuments({ partnerId: partnerDoc._id });
      await partnerDoc.save();
    }
    console.log("Verified and updated partner listing counts.");

    console.log("Seeding Phase 4: Transactions & Leads");
    
    const seededUserSubscriptions = await UserSubscriptions.create([
      {
        order_id: "order_welc123",
        payment_id: "pay_welc123",
        signature: "sig_welc123",
        amount: 999,
        currency: "INR",
        status: "captured",
        paymentMethod: "card",
        user: seededUsers[0]._id,
        subscriptions: seededSubscriptions[1]._id, // Premium Duo
        coupon: seededCoupons[0]._id,
        startDate: new Date(),
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
      },
      {
        order_id: "order_glob456",
        payment_id: "pay_glob456",
        signature: "sig_glob456",
        amount: 2999,
        currency: "INR",
        status: "captured",
        paymentMethod: "upi",
        user: seededUsers[1]._id,
        subscriptions: seededSubscriptions[2]._id, // Elite Globetrotter
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
    ]);

    // Update active subscription field on user profiles
    seededUsers[0].subscription = seededUserSubscriptions[0]._id;
    await seededUsers[0].save();
    seededUsers[1].subscription = seededUserSubscriptions[1]._id;
    await seededUsers[1].save();

    const seededLeads = await Lead.create([
      {
        listingId: seededListings[0]._id, // Manali
        userId: seededUsers[0]._id,
        fullName: "John Doe",
        email: "john@matchmeduo.com",
        phone: "+15550199",
        message: "I am planning a trip with my spouse. Is paragliding suitable for beginners?",
        travelDates: "2026-12-15 to 2026-12-20",
        travelersCount: 2,
        budgetRange: "Medium",
        intentScore: 85,
        status: "new"
      },
      {
        listingId: seededListings[1]._id, // Goa Resort
        userId: seededUsers[1]._id,
        fullName: "Aarav Sharma",
        email: "aarav@matchmeduo.com",
        phone: "+919876543210",
        message: "Do you have ocean view suites available for early November?",
        travelDates: "2026-11-05 to 2026-11-10",
        travelersCount: 3,
        budgetRange: "Premium",
        intentScore: 92,
        status: "contacted",
        adminNotes: "Contacted via phone, sent availability details."
      },
      {
        listingId: seededListings[0]._id, // Manali
        userId: seededUsers[3]._id,
        fullName: "Sarah Connor",
        email: "sarah@matchmeduo.com",
        phone: "+15550299",
        message: "Interested in booking the Manali winter package.",
        travelDates: "2026-12-25 to 2026-12-30",
        travelersCount: 1,
        budgetRange: "Medium",
        intentScore: 95,
        status: "closed",
        adminNotes: "Booking finalized. Payment received."
      }
    ]);

    console.log("Seeding Phase 5: Social, Reviews & Community Interaction");
    
    const seededReviews = await Review.create([
      {
        listingId: seededListings[0]._id,
        userId: seededUsers[3]._id,
        rating: 5,
        title: "Spectacular Snow Experience!",
        review: "This trip was absolutely flawless. The valley views from the resort were stunning and the Solang paragliding was once-in-a-lifetime.",
        isVerifiedLead: true,
        helpfulCount: 5,
        helpfulVotes: [seededUsers[0]._id],
        status: "approved"
      },
      {
        listingId: seededListings[1]._id,
        userId: seededUsers[0]._id,
        rating: 4,
        title: "Relaxing Getaway in North Goa",
        review: "Very pleasant stay right next to the beach. Infinity pool is superb. The only downside was slightly slow room service.",
        isVerifiedLead: true,
        helpfulCount: 2,
        helpfulVotes: [seededUsers[1]._id],
        status: "approved"
      }
    ]);

    const seededFollows = await Follow.create([
      { followerId: seededUsers[0]._id, followingId: seededUsers[1]._id },
      { followerId: seededUsers[1]._id, followingId: seededUsers[0]._id },
      { followerId: seededUsers[3]._id, followingId: seededUsers[0]._id }
    ]);

    // Update followers/following on users
    seededUsers[0].following.push(seededUsers[1]._id);
    seededUsers[0].followers.push(seededUsers[1]._id, seededUsers[3]._id);
    await seededUsers[0].save();

    seededUsers[1].following.push(seededUsers[0]._id);
    seededUsers[1].followers.push(seededUsers[0]._id);
    await seededUsers[1].save();

    const seededGallery = await Gallery.create([
      {
        userId: seededUsers[0]._id,
        images: [
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80",
          "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=300&q=80"
        ]
      },
      {
        userId: seededUsers[1]._id,
        images: [
          "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=300&q=80"
        ]
      }
    ]);

    const seededBlogs = await Blog.create([
      {
        title: "Top 5 Winter Destinations in India",
        tag: "Winter Travel",
        content: "From the snowclad peaks of Gulmarg and Manali to the cold desert of Spiti, here are our top recommendations for a magical winter vacation.",
        blogImg: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=600&q=80",
        status: "Published"
      },
      {
        title: "A Backpacker's Guide to Solo Travel",
        tag: "Solo Travel Tips",
        content: "Solo travel is one of the most rewarding experiences. In this blog, we detail budget tips, packing guides, and safety measures.",
        blogImg: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80",
        status: "Published"
      }
    ]);

    const seededPosts = await CommunityPost.create([
      {
        content: "Just returned from an amazing trekking trip in Himachal. Looking for friends to plan a Ladakh biking tour next month!",
        postImg: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
        location: "Manali, India",
        likes: [seededUsers[1]._id],
        guestLikes: 10,
        shareCount: 2,
        author: seededUsers[0]._id
      },
      {
        content: "Exploring the heritage spots of Udaipur. The palaces are even more beautiful in person.",
        postImg: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=600&q=80",
        location: "Udaipur, India",
        likes: [seededUsers[0]._id, seededUsers[3]._id],
        guestLikes: 4,
        shareCount: 1,
        author: seededUsers[1]._id
      }
    ]);

    const seededMessages = await Message.create([
      { senderId: seededUsers[0]._id, receiverId: seededUsers[1]._id, message: "Hey Aarav! Saw your Udaipur post, looks stunning." },
      { senderId: seededUsers[1]._id, receiverId: seededUsers[0]._id, message: "Hey John! Thanks, it is really beautiful here." },
      { senderId: seededUsers[0]._id, receiverId: seededUsers[1]._id, message: "Let me know when you plan the next biking trip, I'd love to join!" }
    ]);

    const seededTickets = await Ticket.create([
      {
        category: "Subscription Billing",
        subject: "Coupon not applied to my subscription order",
        description: "I tried using the WELCOME10 coupon but it was not applied to my checkout amount.",
        images: [],
        status: "open",
        priority: "medium",
        contactMode: "email",
        contact: "john@matchmeduo.com",
        userId: seededUsers[0]._id,
        adminId: seededAdmins[1]._id,
        reopencount: 0
      }
    ]);

    const seededTicketChats = await TicketChat.create([
      {
        senderId: seededUsers[0]._id,
        receiverId: seededAdmins[1]._id,
        message: "Hi, I checked out but the total didn't reflect the 10% discount.",
        ticketId: seededTickets[0]._id
      },
      {
        senderId: seededAdmins[1]._id,
        receiverId: seededUsers[0]._id,
        message: "Hello John, let me check the transaction details. We will apply the discount post-payment if verified.",
        ticketId: seededTickets[0]._id
      }
    ]);

    const seededTrips = await Trip.create([
      {
        tripName: "Manali Biking & Valley Exploration",
        startCountry: "India",
        destinationCountry: "India",
        destinationState: "Himachal Pradesh",
        destinationCity: "Manali",
        departureDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        returnDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
        modeOfTransport: "Motorbike",
        travelBuddyGender: "male",
        travelBuddyCommunity: "Any",
        userBudget: 15000,
        buddyBudget: 15000,
        budgetRange: 5000,
        userId: seededUsers[1]._id,
        travelbuddy: null
      },
      {
        tripName: "Solo Backpacking in US National Parks",
        startCountry: "United States",
        destinationCountry: "United States",
        destinationState: "California",
        destinationCity: "Yosemite",
        departureDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        returnDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
        modeOfTransport: "Car rental",
        travelBuddyGender: "Any",
        travelBuddyCommunity: "Any",
        userBudget: 800,
        buddyBudget: 800,
        budgetRange: 200,
        userId: seededUsers[0]._id,
        travelbuddy: seededUsers[3]._id
      }
    ]);

    const seededTripRequests = await TripRequest.create([
      {
        tripId: seededTrips[0]._id,
        requesterId: seededUsers[0]._id,
        status: "pending"
      }
    ]);

    const seededRecentlyViewed = await RecentlyViewed.create([
      { userId: seededUsers[0]._id, listingId: seededListings[0]._id },
      { userId: seededUsers[1]._id, listingId: seededListings[1]._id }
    ]);

    const seededSavedListings = await SavedListing.create([
      { userId: seededUsers[0]._id, listingId: seededListings[0]._id, notifiedReviewCount: 1 },
      { userId: seededUsers[1]._id, listingId: seededListings[1]._id, notifiedReviewCount: 1 }
    ]);

    const seededUserPreferences = await UserPreference.create([
      { userId: seededUsers[0]._id, preferredCategories: ["travel", "activity"], preferredLocations: ["Manali", "Ladakh"] },
      { userId: seededUsers[1]._id, preferredCategories: ["hotel", "restaurant"], preferredLocations: ["Goa", "Mumbai"] }
    ]);

    const seededUserRequests = await UserRequest.create([
      { senderId: seededUsers[0]._id, receiverId: seededUsers[1]._id, status: "accepted" },
      { senderId: seededUsers[2]._id, receiverId: seededUsers[0]._id, status: "pending" }
    ]);

    console.log("Seeding Phase 6: System Logging, Alerts & Metrics Analytics");
    
    const seededCronLogs = await CronLog.create([
      { jobName: "Daily Listing Expiration", status: "success", executedAt: new Date() },
      { jobName: "Weekly Metrics Calculation", status: "success", executedAt: new Date() }
    ]);

    const seededInquiryAnalytics = await InquiryAnalytics.create([
      { listingId: seededListings[0]._id, visitorId: "visitor_abc123", event: "form_view" },
      { listingId: seededListings[0]._id, visitorId: "visitor_abc123", event: "step1_complete" },
      { listingId: seededListings[0]._id, visitorId: "visitor_abc123", event: "submit" }
    ]);

    const seededListingViews = await ListingView.create([
      { listingId: seededListings[0]._id, viewerId: "viewer_xyz789", createdAt: new Date() },
      { listingId: seededListings[1]._id, viewerId: "viewer_xyz789", createdAt: new Date() }
    ]);

    const seededMarketplaceAlerts = await MarketplaceAlert.create([
      {
        listingId: seededListings[4]._id, // Ladakh biking pending review
        type: "low_quality",
        message: "Completeness score is below 60%. Missing gallery images.",
        status: "active"
      },
      {
        leadId: seededLeads[0]._id, // Stale lead
        type: "unworked_lead",
        message: "New lead from John Doe has been uncontacted for more than 48 hours.",
        status: "active"
      }
    ]);

    const seededMonthlyStats = await MonthlyStats.create([
      {
        listingId: seededListings[0]._id,
        year: 2026,
        month: 6,
        views: 120,
        leads: 2,
        conversions: 1
      },
      {
        listingId: seededListings[1]._id,
        year: 2026,
        month: 6,
        views: 250,
        leads: 1,
        conversions: 0
      }
    ]);

    const seededWeeklySummary = await WeeklySummary.create([
      {
        weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        weekEnd: new Date(),
        newListingsCount: 5,
        leadsCount: 3,
        closedLeadsCount: 1,
        conversionRate: 33,
        topListings: [
          {
            listingId: seededListings[1]._id,
            overview: "Luxury beach resort in Goa.",
            views: 250,
            leads: 1,
            conversions: 0
          }
        ]
      }
    ]);

    const seededAdminActivityLogs = await AdminActivityLog.create([
      {
        action: "verify_partner",
        entityType: "listing",
        entityId: seededListings[0]._id,
        adminId: seededAdmins[0]._id,
        metadata: { partnerName: "Eco-Luxe Travel Partners" }
      }
    ]);

    const seededActivities = await Activity.create([
      {
        userId: seededUsers[0]._id,
        type: "listing_saved",
        message: "You saved 'Manali Winter Wonderland Resort Stay'",
        meta: { listingId: seededListings[0]._id }
      },
      {
        userId: seededUsers[3]._id,
        type: "review_published",
        message: "Your review for Manali Winter Wonderland has been approved.",
        meta: { reviewId: seededReviews[0]._id }
      }
    ]);

    const seededNotifications = await Notification.create([
      {
        userIds: [seededUsers[0]._id, seededUsers[1]._id],
        type: "marketplace",
        category: "marketplace",
        message: "New curated weekend travel packages have been published!",
        readBy: [],
        archivedBy: [],
        deletedBy: [],
        meta: {}
      }
    ]);

    const seededNotificationPreferences = await NotificationPreference.create([
      { userId: seededUsers[0]._id, savedListingAlerts: true, reviewAlerts: true, referralAlerts: true, achievementAlerts: true, communityAlerts: true, marketingUpdates: true },
      { userId: seededUsers[1]._id, savedListingAlerts: true, reviewAlerts: true, referralAlerts: true, achievementAlerts: true, communityAlerts: true, marketingUpdates: true },
      { userId: seededUsers[2]._id, savedListingAlerts: true, reviewAlerts: true, referralAlerts: true, achievementAlerts: true, communityAlerts: true, marketingUpdates: true },
      { userId: seededUsers[3]._id, savedListingAlerts: true, reviewAlerts: true, referralAlerts: true, achievementAlerts: true, communityAlerts: true, marketingUpdates: true }
    ]);

    const seededHeroCMS = await HeroCMS.create([
      {
        pageName: "Homepage",
        title: "Find Your Perfect Travel Buddy & Deal",
        subtitle: "Connect with like-minded explorers and book handpicked packages globally.",
        image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80"
      },
      {
        pageName: "DiscoverBuddy",
        title: "Discover Travel Buddies",
        subtitle: "Match with travelers sharing your vibes, languages, and destinations.",
        image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1200&q=80"
      },
      {
        pageName: "trips",
        title: "Upcoming Community Trips",
        subtitle: "Join exciting group trips planned by local partners and fellow community members.",
        image: "https://images.unsplash.com/photo-1488085061387-422e29b40080?auto=format&fit=crop&w=1200&q=80"
      },
      {
        pageName: "B2B",
        title: "B2B Partner Ecosystem",
        subtitle: "Expand your travel agency network and listing metrics directly through our portal.",
        image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80"
      }
    ]);

    const seededFeaturedDestinations = await FeaturedDestination.create([
      { title: "Manali Winters", image: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=400&q=80" },
      { title: "Goa Beaches", image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80" },
      { title: "Udaipur Lakes", image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=400&q=80" }
    ]);

    console.log("Seeding completed successfully.");

    // 4. Validate Credentials (simulated login check)
    console.log("Validating seeded credentials...");
    
    // Check SuperAdmin login
    const superAdminCheck = await Admin.findOne({ email: "superadmin@matchmeduo.com" });
    const isSuperAdminPasswordCorrect = await superAdminCheck.isPasswordCorrect("admin123");
    if (!isSuperAdminPasswordCorrect) throw new Error("SuperAdmin credential check failed!");
    console.log("SuperAdmin login verification: SUCCESS");

    // Check ContentManager login
    const contentManagerCheck = await Admin.findOne({ email: "content@matchmeduo.com" });
    const isContentManagerPasswordCorrect = await contentManagerCheck.isPasswordCorrect("123456");
    if (!isContentManagerPasswordCorrect) throw new Error("ContentManager credential check failed!");
    console.log("ContentManager login verification: SUCCESS");

    // Check Consumer login
    const johnDoeCheck = await User.findOne({ email: "john@matchmeduo.com" });
    const isJohnPasswordCorrect = await johnDoeCheck.isPasswordCorrect("123456");
    if (!isJohnPasswordCorrect) throw new Error("John Doe login verification failed!");
    console.log("John Doe login verification: SUCCESS");

    console.log("Self-verification completed successfully. All checkmarks passed!");

  } catch (error) {
    console.error("Seeding operation failed:", error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
};

seedDatabase();
