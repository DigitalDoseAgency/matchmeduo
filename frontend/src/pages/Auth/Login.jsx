import React, { useState } from "react";
import { FaPhone } from "react-icons/fa6";

const Login = () => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState("");

  const handleMobileChange = (e) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 10) {
      setMobile(value);
      setMobileError("");
    } else if (!/^\d*$/.test(value)) {
      setMobileError("Only numbers are allowed");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mobile.length !== 10) {
      setMobileError("Mobile number must be exactly 10 digits");
      return;
    }
    console.log("Mobile:", mobile);
    console.log("OTP:", otp.join(""));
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
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <div className="form-control w-full mb-4">
          <label className="label">
            <span className="label-text text-primary pb-1">Mobile number</span>
          </label>
          <div className="relative text-info ">
            <span className="absolute inset-y-0 left-3 flex items-center ">
              <FaPhone />
            </span>
            <input
              type="text"
              placeholder="9876543210"
              value={mobile}
              onChange={handleMobileChange}
              className="w-full pl-10 text-primary  border tracking-wider border-white/30 bg-white/50 input transition-all placeholder:text-info"
            />
          </div>
          {mobileError && (
            <span className="text-red-500 text-sm mt-1">{mobileError}</span>
          )}
        </div>

        <div className="form-control w-full mb-6">
          <label className="label">
            <span className="label-text text-primary">
              Enter OTP sent to your mobile number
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
                className="w-14 h-14 text-center border border-white/30 bg-white/50 rounded-xl text-xl font-semibold text-primary transition-all"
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
    </div>
  );
};

export default Login;
