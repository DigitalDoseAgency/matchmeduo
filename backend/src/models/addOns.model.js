import moongse from "mongoose";
const addOnsSchema = new moongse.Schema(
  {
    name: {
      type: String,
      required: true,
    },
   price: {
      type: [
        {
          currency: { type: String, required: true },
          value: { type: Number, required: true },
        },
      ],
      required: true,
    },
  },
  { timestamps: true },
);

export const AddOns = moongse.model("AddOns", addOnsSchema);
