import Partner from "../models/partner.model.js";

// ─── CREATE ──────────────────────────────────────────────────────────────────
export const createPartner = async (req, res) => {
  try {
    const { name, email, phone, website, status } = req.body;

    // Basic field validation
    if (!name || !email || !phone) {
      return res
        .status(400)
        .json({ message: "Name, email, and phone are required" });
    }

    // Prevent duplicate email
    const existing = await Partner.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res
        .status(409)
        .json({ message: "A partner with this email already exists" });
    }

    const partner = await Partner.create({ name, email, phone, website, status });

    return res
      .status(201)
      .json({ message: "Partner created successfully", data: partner });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── GET ALL ──────────────────────────────────────────────────────────────────
export const getAllPartners = async (req, res) => {
  try {
    const { search, status } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { partnerId: { $regex: search, $options: "i" } },
      ];
    }

    const partners = await Partner.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({ data: partners });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────
export const getPartnerById = async (req, res) => {
  try {
    const { id } = req.params;
    const partner = await Partner.findById(id);

    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }

    return res.status(200).json({ data: partner });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────
export const updatePartner = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, website, status } = req.body;

    // If email is being changed, check for conflicts
    if (email) {
      const conflict = await Partner.findOne({
        email: email.toLowerCase().trim(),
        _id: { $ne: id },
      });
      if (conflict) {
        return res
          .status(409)
          .json({ message: "Another partner with this email already exists" });
      }
    }

    const partner = await Partner.findByIdAndUpdate(
      id,
      { name, email, phone, website, status },
      { new: true, runValidators: true },
    );

    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }

    return res
      .status(200)
      .json({ message: "Partner updated successfully", data: partner });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────
export const deletePartner = async (req, res) => {
  try {
    const { id } = req.params;

    const partner = await Partner.findByIdAndDelete(id);

    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }

    return res.status(200).json({ message: "Partner deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ─── STATS ────────────────────────────────────────────────────────────────────
export const getPartnerStats = async (req, res) => {
  try {
    const totalPartners = await Partner.countDocuments();
    const verifiedPartners = await Partner.countDocuments({ status: "Verified" });
    const pendingKYC = await Partner.countDocuments({ status: "Pending" });
    const totalListings = await Partner.aggregate([
      { $group: { _id: null, total: { $sum: "$listings" } } },
    ]);

    return res.status(200).json({
      data: {
        totalPartners,
        verifiedPartners,
        pendingKYC,
        totalListings: totalListings[0]?.total ?? 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
