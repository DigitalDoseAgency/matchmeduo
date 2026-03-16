import Coupon from "../models/coupon.model.js";

export const createCoupon = async (req, res) => {
  try {
    const coupon = new Coupon(req.body);
    await coupon.save();
    res
      .status(201)
      .json({ message: "Coupon created successfully", data: coupon });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find()
      .populate("selectedPlans", "planName")
      .sort({ createdAt: -1 });
    res.status(200).json({ data: coupons });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    await Coupon.findByIdAndDelete(id);
    res.status(200).json({ message: "Coupon deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    res
      .status(200)
      .json({ message: "Coupon updated successfully", data: coupon });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const validateCoupon = async (req, res) => {
  try {
    const { couponCode, planId } = req.body;
    const coupon = await Coupon.findOne({ couponCode, isActive: true });

    if (!coupon) return res.status(404).json({ message: "Invalid coupon code" });

    const now = new Date();
    if (!coupon.neverExpiry && coupon.expiryDate && coupon.expiryDate < now)
      return res.status(400).json({ message: "Coupon has expired" });

    if (coupon.startDate && coupon.startDate > now)
      return res.status(400).json({ message: "Coupon is not active yet" });

    if (coupon.totalUsageLimit && coupon.usageCount >= coupon.totalUsageLimit)
      return res.status(400).json({ message: "Coupon usage limit reached" });

    if (
      coupon.selectedPlans.length > 0 &&
      !coupon.selectedPlans.map((id) => id.toString()).includes(planId)
    )
      return res.status(400).json({ message: "Coupon not valid for this plan" });

    res.status(200).json({
      message: "Coupon applied successfully",
      data: {
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        INRPrice: coupon.INRPrice,
        USDPrice: coupon.USDPrice,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
