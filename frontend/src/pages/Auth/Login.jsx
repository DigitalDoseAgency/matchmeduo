import axios, { AxiosError } from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { MdOutlineEmail } from "react-icons/md";
import useUserStore from "../../stores/user-store";
import { useNavigate } from "react-router";
import { API_PATHS } from "../../utils/config";

const Login = () => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useUserStore();
  const navigate = useNavigate();

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError("");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
    try {
      const response = await axios.post(API_PATHS.AUTH.LOGIN, { email });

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
      console.error(error);
    }

    // toast.error(response.data.message);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await axios.post(API_PATHS.AUTH.LOGIN_VERIFY, {
      email,
      otp: otp.join(""),
    });
    if (response.status === 200) {
      const { data, accessToken, refreshToken } = response.data;
      login(data, accessToken, refreshToken);
      toast.success(response.data.message);
      navigate("/");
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
      {!otpSent ? (
        <form onSubmit={handleSendOtp} className="flex-1 flex flex-col">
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
                className="w-full pl-10  border border-primary bg-base-300 tracking-wider  input transition-all placeholder:text-info"
              />
            </div>
            {emailError && (
              <span className="text-red-500 text-sm mt-1">{emailError}</span>
            )}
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
              <span className="label-text text-primary pb-1">Email</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-primary z-10">
                <MdOutlineEmail />
              </span>
              <input
                type="email"
                value={email}
                disabled
                className="w-full pl-10  border border-primary bg-base-300 tracking-wider  input transition-all opacity-60"
              />
            </div>
          </div>

          <div className="form-control w-full mb-6">
            <label className="label">
              <span className="label-text text-primary">
                Enter OTP sent to your email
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
                  className="w-14 h-14 text-center border  bg-base-300 rounded-xl text-xl font-semibold text-primary transition-all"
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
