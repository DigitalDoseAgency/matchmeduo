import React, { useState } from "react";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { MdAdminPanelSettings } from "react-icons/md";
import axios from "axios";
import { API_PATHS, BASE_URL } from "@utils/config";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import useAdminStore from "@stores/admin-store";

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAdminStore();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      toast.error("Email and password are required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(API_PATHS.ADMIN.LOGIN, formData);

      if (response.data) {
        login(response.data.data, response.data.accessToken);
        toast.success("Login successful!");
        navigate("/admin");
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Login failed";

      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #0B4B54 0%, #0d5f6b 40%, #2A777C 100%)",
      }}
    >
      {/* Subtle dot pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle, #B0D3D4 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Glowing blobs */}
      <div
        className="absolute top-[-80px] left-[-80px] w-80 h-80 rounded-full opacity-20 blur-3xl"
        style={{ background: "#B0D3D4" }}
      />
      <div
        className="absolute bottom-[-60px] right-[-60px] w-72 h-72 rounded-full opacity-20 blur-3xl"
        style={{ background: "#2A777C" }}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div
          className="rounded-2xl shadow-2xl overflow-hidden"
          style={{ background: "#EEF7F1" }}
        >
          {/* Header */}
          <div
            className="p-8 text-center"
            style={{
              background: "linear-gradient(135deg, #0B4B54 0%, #2A777C 100%)",
            }}
          >
            <div
              className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 backdrop-blur-sm"
              style={{
                background: "rgba(176,211,212,0.25)",
                border: "1.5px solid rgba(176,211,212,0.5)",
              }}
            >
              <MdAdminPanelSettings className="text-5xl text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2 font-poppins">
              Admin Portal
            </h1>
            <p className="text-sm" style={{ color: "#B0D3D4" }}>
              Sign in to access dashboard
            </p>
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#0B4B54" }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiMail style={{ color: "#2A777C" }} className="text-lg" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 rounded-lg transition-all outline-none text-sm"
                    style={{
                      background: "#ffffff",
                      border: "1.5px solid #D5E5E5",
                      color: "#0B4B54",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#2A777C")}
                    onBlur={(e) => (e.target.style.borderColor = "#D5E5E5")}
                    placeholder="admin@example.com"
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  className="block text-sm font-medium mb-2"
                  style={{ color: "#0B4B54" }}
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FiLock style={{ color: "#2A777C" }} className="text-lg" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-12 pr-12 py-3 rounded-lg transition-all outline-none text-sm"
                    style={{
                      background: "#ffffff",
                      border: "1.5px solid #D5E5E5",
                      color: "#0B4B54",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#2A777C")}
                    onBlur={(e) => (e.target.style.borderColor = "#D5E5E5")}
                    placeholder="*******"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center transition-colors"
                    style={{ color: "#7E9EA0" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#0B4B54")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "#7E9EA0")
                    }
                  >
                    {showPassword ? (
                      <FiEyeOff className="text-lg" />
                    ) : (
                      <FiEye className="text-lg" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                style={{
                  background:
                    "linear-gradient(135deg, #0B4B54 0%, #2A777C 100%)",
                }}
                onMouseEnter={(e) =>
                  !loading &&
                  (e.currentTarget.style.background =
                    "linear-gradient(135deg, #2A777C 0%, #0B4B54 100%)")
                }
                onMouseLeave={(e) =>
                  !loading &&
                  (e.currentTarget.style.background =
                    "linear-gradient(135deg, #0B4B54 0%, #2A777C 100%)")
                }
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Text */}
        <p
          className="text-center text-sm mt-6"
          style={{ color: "rgba(176,211,212,0.8)" }}
        >
          © 2026 MatchMeDuo Admin. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
