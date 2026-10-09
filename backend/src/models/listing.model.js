import mongoose from "mongoose";

// Sub-schemas for Travel Category
const travelItinerarySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true }
});

const travelDetailsSchema = new mongoose.Schema({
  itinerary: [travelItinerarySchema],
  inclusions: [{ type: String, trim: true }],
  exclusions: [{ type: String, trim: true }]
});

// Sub-schemas for Hotel Category
const roomDetailsSchema = new mongoose.Schema({
  type: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  capacity: { type: Number, required: true, min: 1 },
  description: { type: String, trim: true },
  image: { type: String }
});

const hotelDetailsSchema = new mongoose.Schema({
  amenities: [{ type: String, trim: true }],
  rooms: [roomDetailsSchema]
});

// Sub-schemas for Restaurant Category
const timeSlotSchema = new mongoose.Schema({
  open: { type: String, required: true, trim: true },
  close: { type: String, required: true, trim: true }
});

const openingHoursSchema = new mongoose.Schema({
  days: { type: String, required: true, trim: true },
  slots: [timeSlotSchema]
});

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 }
});

const menuCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  items: [menuItemSchema]
});

const restaurantDetailsSchema = new mongoose.Schema({
  openingHours: [openingHoursSchema],
  menuHighlights: [menuCategorySchema]
});

// Sub-schemas for Activity Category
const activityItinerarySchema = new mongoose.Schema({
  time: { type: String, trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  whatsIncluded: [{ type: String, trim: true }]
});

const activityDetailsSchema = new mongoose.Schema({
  itinerary: [activityItinerarySchema]
});

// Main Listing Schema
const listingSchema = new mongoose.Schema(
  {
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Partner",
      required: true
    },
    category: {
      type: String,
      enum: ["travel", "hotel", "restaurant", "activity"],
      required: true
    },
    listingImage: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    // Computed average rating from approved reviews (updated by updateListingRatingAggregation)
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    // Price validation (offerPrice <= price) is enforced in the controller before save
    offerPrice: {
      type: Number,
      min: 0
    },
    duration: {
      type: String,
      required: true,
      trim: true
    },
    overview: {
      type: String,
      required: true,
      trim: true
    },
    gallery: [{ type: String }],
    status: {
      type: String,
      enum: ["draft", "pending_review", "published", "paused", "archived"],
      default: "draft"
    },
    views: {
      type: Number,
      default: 0
    },
    uniqueViews: {
      type: Number,
      default: 0
    },
    saveCount: {
      type: Number,
      default: 0
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    ratingDistribution: {
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 }
    },

    // Category-specific embedded documents
    travelDetails: {
      type: travelDetailsSchema,
      default: undefined,
      required: [
        function() { return this.category === "travel"; },
        "Travel details are required for travel category"
      ],
      validate: {
        validator: async function(val) {
          let cat = this.category;
          if (cat === undefined && typeof this.getQuery === "function") {
            const doc = await mongoose.model("Listing").findOne(this.getQuery());
            if (doc) cat = doc.category;
          }
          if (cat !== "travel") return true;
          return val && val.itinerary && val.itinerary.length > 0;
        },
        message: "Travel listings must have at least one itinerary day."
      }
    },
    hotelDetails: {
      type: hotelDetailsSchema,
      default: undefined,
      required: [
        function() { return this.category === "hotel"; },
        "Hotel details are required for hotel category"
      ],
      validate: {
        validator: async function(val) {
          let cat = this.category;
          if (cat === undefined && typeof this.getQuery === "function") {
            const doc = await mongoose.model("Listing").findOne(this.getQuery());
            if (doc) cat = doc.category;
          }
          if (cat !== "hotel") return true;
          return val && val.rooms && val.rooms.length > 0;
        },
        message: "Hotel listings must have at least one room."
      }
    },
    restaurantDetails: {
      type: restaurantDetailsSchema,
      default: undefined,
      required: [
        function() { return this.category === "restaurant"; },
        "Restaurant details are required for restaurant category"
      ],
      validate: {
        validator: async function(val) {
          let cat = this.category;
          if (cat === undefined && typeof this.getQuery === "function") {
            const doc = await mongoose.model("Listing").findOne(this.getQuery());
            if (doc) cat = doc.category;
          }
          if (cat !== "restaurant") return true;
          return val && val.openingHours && val.openingHours.length > 0;
        },
        message: "Restaurant listings must specify opening hours."
      }
    },
    activityDetails: {
      type: activityDetailsSchema,
      default: undefined,
      required: [
        function() { return this.category === "activity"; },
        "Activity details are required for activity category"
      ],
      validate: {
        validator: async function(val) {
          let cat = this.category;
          if (cat === undefined && typeof this.getQuery === "function") {
            const doc = await mongoose.model("Listing").findOne(this.getQuery());
            if (doc) cat = doc.category;
          }
          if (cat !== "activity") return true;
          return val && val.itinerary && val.itinerary.length > 0;
        },
        message: "Activity listings must have at least one itinerary item."
      }
    }
  },
  { timestamps: true }
);

// ── Compound Indexes for production query performance ──────────────────────────
listingSchema.index({ status: 1, createdAt: -1 });
listingSchema.index({ category: 1, status: 1 });
listingSchema.index({ partnerId: 1, status: 1 });
listingSchema.index({ city: 1 });
listingSchema.index({ country: 1 });
listingSchema.index({ overview: "text" });

export default mongoose.model("Listing", listingSchema);
