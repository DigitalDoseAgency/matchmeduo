import { Admin } from "../models/admin.model.js";


const generateAccessTokenHelper = async (adminId) => {
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw new Error("Admin not found");
  }
  return admin.generateAccessToken();
};

export const registerAdmin = async (req, res) => {
  try {
    const { adminname, email, password, role } = req.body;
    // console.log(adminname, email, password);
    if (!adminname || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(409).json({ message: "Admin already exists" });
    }

    const admin = await Admin.create({
      adminname,
      email,
      password,
      role: role || "admin",
    });

    const createdAdmin = await Admin.findById(admin._id).select(
      "-password",
    );

    return res
      .status(201)
      .json({ message: "Admin registered successfully", data: createdAdmin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isPasswordValid = await admin.isPasswordCorrect(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Password Wrong" });
    }

    const accessToken = await generateAccessTokenHelper(admin._id);

    const loggedInAdmin = await Admin.findById(admin._id).select(
      "-password",
    );

    const options = { secure: true };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .json({
        message: "Admin logged in successfully",
        data: loggedInAdmin,
        accessToken,
      });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const logoutAdmin = async (req, res) => {
  try {
    const options = { secure: true };

    return res
      .status(200)
      .clearCookie("accessToken", options)
      .json({ message: "Admin logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password");
    return res.status(200).json({ data: admins });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAdminById = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = await Admin.findById(id).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    return res.status(200).json({ data: admin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminname, email, role } = req.body;

    const admin = await Admin.findByIdAndUpdate(
      id,
      { adminname, email, role },
      { new: true, runValidators: true },
    ).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    return res
      .status(200)
      .json({ message: "Admin updated successfully", data: admin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const currentAdmin = req.admin._id;
    if (currentAdmin.toString() === id) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }
    const admin = await Admin.findByIdAndDelete(id);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    return res.status(200).json({ message: "Admin deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
