import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema(
  {
    partnerId: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (v) {
          return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
        },
        message: (props) => `${props.value} is not a valid email address!`,
      },
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: function (v) {
          return /^\+?[0-9\s\-()]{7,20}$/.test(v);
        },
        message: (props) => `${props.value} is not a valid phone number!`,
      },
    },
    website: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: function (v) {
          if (!v) return true; // Optional website
          return /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/.test(
            v,
          );
        },
        message: (props) => `${props.value} is not a valid website URL!`,
      },
    },
    status: {
      type: String,
      enum: ["Pending", "Verified"],
      default: "Pending",
    },
    listings: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Auto-generate a human-readable partnerId before saving
partnerSchema.pre("save", async function () {
  if (this.isNew && !this.partnerId) {
    const count = await mongoose.model("Partner").countDocuments();
    this.partnerId = `PT-${String(1001 + count).padStart(4, "0")}`;
  }
});

export default mongoose.model("Partner", partnerSchema);
