import mongoose from "mongoose";

// Sub-schemas for Travel Category
const travelItinerarySchema = new mongoose.Schema({
  id: { type: Number },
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
  image: { type: String } // Secure Cloudinary URL or placeholder
});

const hotelDetailsSchema = new mongoose.Schema({
  amenities: [{ type: String, trim: true }],
  rooms: [roomDetailsSchema]
});

// Sub-schemas for Restaurant Category
const timeSlotSchema = new mongoose.Schema({
  open: { type: String, required: true, trim: true }, // Format "HH:MM"
  close: { type: String, required: true, trim: true }
});

const openingHoursSchema = new mongoose.Schema({
  days: { type: String, required: true, trim: true }, // E.g., "Monday - Friday"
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
  id: { type: Number },
  time: { type: String, trim: true }, // Format "HH:MM"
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
      type: String, // Secure Cloudinary URL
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
    offerPrice: {
      type: Number,
      min: 0,
      validate: {
        validator: function(val) {
          // If no offerPrice is provided, return true.
          if (val === undefined || val === null) {
            return true;
          }
          
          let priceVal;
          // If this is a Query validator (e.g. during findByIdAndUpdate)
          if (typeof this.getUpdate === "function") {
            const update = this.getUpdate();
            if (update) {
              priceVal = update.price !== undefined ? update.price : (update.$set?.price !== undefined ? update.$set.price : undefined);
            }
          } else {
            // Document level validation (e.g. during save/create)
            priceVal = this.price;
          }

          // If we cannot determine the price, skip validation
          if (priceVal === undefined) {
            return true;
          }
          return val <= priceVal;
        },
        message: "Offer price must be less than or equal to the normal price"
      }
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
    gallery: [{ type: String }], // Array of Cloudinary URLs
    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Published"
    },
    
    // Category-specific embedded documents
    travelDetails: { type: travelDetailsSchema, default: undefined },
    hotelDetails: { type: hotelDetailsSchema, default: undefined },
    restaurantDetails: { type: restaurantDetailsSchema, default: undefined },
    activityDetails: { type: activityDetailsSchema, default: undefined }
  },
  { timestamps: true }
);

export default mongoose.model("Listing", listingSchema);

