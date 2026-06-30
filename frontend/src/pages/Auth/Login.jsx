import axios, { AxiosError } from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { MdOutlineEmail } from "react-icons/md";
import { FiPhone, FiLock } from "react-icons/fi";
import useUserStore from "@stores/user-store";
import { useNavigate, useLocation } from "react-router";
import { API_PATHS } from "@utils/config";

const Login = () => {
  const [loginMethod, setLoginMethod] = useState("email"); // "email" or "mobile"
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [emailError, setEmailError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useUserStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError("");
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }
    setIsLoading(true);
    try {
      const response = await axios.post(API_PATHS.AUTH.LOGIN, {
        email,
        password,
      });
      if (response.status === 200) {
        const { data } = response.data;
        login(data);
        toast.success(response.data.message);
        navigate(location.state?.redirectTo || "/");
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
    setIsLoading(false);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(API_PATHS.AUTH.LOGIN, { mobile });
      if (response.status === 200) {
        toast.success(response.data.message);
        setOtpSent(true);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await axios.post(API_PATHS.AUTH.LOGIN_VERIFY, {
      mobile,
      otp: otp.join(""),
    });
    if (response.status === 200) {
      const { data, accessToken } = response.data;
      login(data, accessToken);
      toast.success(response.data.message);
      navigate(location.state?.redirectTo || "/");
    } else {
      toast.error(response.data.message);
    }
  };

  const handleOtpChange = (index, value) => {
    if (/^\d*$/.test(value) && value.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto focus next input
      if (value && index < 3) {
        document.getElementById(`otp-${index + 1}`).focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {loginMethod === "email" ? (
        <form onSubmit={handlePasswordLogin} className="flex-1 flex flex-col">
          <div className="form-control w-full mb-4">
            <label className="label">
              <span className="label-text text-primary pb-1">Email</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-primary z-10">
                <MdOutlineEmail />
              </span>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={handleEmailChange}
                className="w-full pl-10 border border-primary bg-base-300 tracking-wider input transition-all placeholder:text-info"
              />
            </div>
            {emailError && (
              <span className="text-red-500 text-sm mt-1">{emailError}</span>
            )}
          </div>

          <div className="form-control w-full mb-4">
            <label className="label">
              <span className="label-text text-primary pb-1">Password</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-primary z-10">
                <FiLock />
              </span>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 border border-primary bg-base-300 tracking-wider input transition-all placeholder:text-info"
              />
            </div>
          </div>

          <div className="text-center mb-4">
            <button
              type="button"
              onClick={() => setLoginMethod("mobile")}
              className="text-primary hover:underline text-sm"
            >
              Login with Number
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn border border-primary bg-accent hover:bg-primary text-white h-14 tracking-wider"
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>
      ) : !otpSent ? (
        <form onSubmit={handleSendOtp} className="flex-1 flex flex-col">
          <div className="form-control w-full mb-4">
            <label className="label">
              <span className="label-text text-primary pb-1">
                Mobile Number
              </span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-primary z-10">
                <FiPhone />
              </span>
              <input
                type="tel"
                placeholder="Enter your mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full pl-10 border border-primary bg-base-300 tracking-wider input transition-all placeholder:text-info"
              />
            </div>
          </div>

          <div className="text-center mb-4">
            <button
              type="button"
              onClick={() => setLoginMethod("email")}
              className="text-primary hover:underline text-sm"
            >
              Login with Email
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn border border-primary bg-accent hover:bg-primary text-white h-14 tracking-wider"
          >
            {isLoading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
          <div className="form-control w-full mb-4">
            <label className="label">
              <span className="label-text text-primary pb-1">
                Mobile Number
              </span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-primary z-10">
                <FiPhone />
              </span>
              <input
                type="tel"
                value={mobile}
                disabled
                className="w-full pl-10 border border-primary bg-base-300 tracking-wider input transition-all opacity-60"
              />
            </div>
          </div>

          <div className="form-control w-full mb-6">
            <label className="label">
              <span className="label-text text-primary">
                Enter OTP sent to your mobile
              </span>
            </label>
            <div className="flex justify-center gap-12 pt-4">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className="w-14 h-14 text-center border bg-base-300 rounded-xl text-xl font-semibold text-primary transition-all"
                  maxLength="1"
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 mb-8">
            <label htmlFor="remember" className="label">
              <input
                type="checkbox"
                className="checkbox checkbox-primary rounded-sm"
                id="remember"
              />
              Remember me
            </label>
          </div>

          <button
            type="submit"
            className="btn border border-primary bg-accent hover:bg-primary text-white h-14 tracking-wider"
          >
            Login
          </button>
        </form>
      )}
    </div>
  );
};

export default Login;
