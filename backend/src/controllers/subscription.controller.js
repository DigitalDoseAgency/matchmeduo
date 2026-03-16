import { Subscription } from "../models/subscription.model.js";

export const createPlan = async (req, res) => {
  try {
    const { planName, duration, price, offerPrice, subText, benefits, addOns } =
      req.body;

    const subscription = new Subscription({
      planName,
      duration,
      price,
      offerPrice,
      subText,
      benefits,
      addOns,
    });

    await subscription.save();

    res.status(201).json({
      message: "Subscription plan created successfully",
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating subscription plan",
      error: error.message,
    });
  }
};

export const getAllPlans = async (req, res) => {
  try {
    const plans = await Subscription.find();
    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching subscription plans",
      error: error.message,
    });
  }
};

export const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.isBestseller === true) {
      await Subscription.updateMany(
        { _id: { $ne: id } },
        { isBestseller: false },
      );
    }

    const updatedPlan = await Subscription.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedPlan) {
      return res.status(404).json({
        message: "Subscription plan not found",
      });
    }

    res.status(200).json({
      message: "Subscription plan updated successfully",
      data: updatedPlan,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating subscription plan",
      error: error.message,
    });
  }
};
export const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedPlan = await Subscription.findByIdAndDelete(id);

    if (!deletedPlan) {
      return res.status(404).json({
        message: "Subscription plan not found",
      });
    }

    res.status(200).json({
      message: "Subscription plan deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting subscription plan",
      error: error.message,
    });
  }
};

export const getActivePlan = async (req, res) => {
  try {
    const activePlans = await Subscription.find({ isActive: true });
    res.status(200).json({
      data: activePlans,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching subscription plans",
      error: error.message,
    });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const updatedPlan = await Subscription.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true }
    );

    if (!updatedPlan) {
      return res.status(404).json({ message: "Subscription plan not found" });
    }

    res.status(200).json({
      message: `Subscription plan ${isActive ? "activated" : "deactivated"} successfully`,
      data: updatedPlan,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating subscription status",
      error: error.message,
    });
  }
};
