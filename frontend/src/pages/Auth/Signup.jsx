import React, { useState } from "react";
import { FaPhone, FaUser, FaEnvelope } from "react-icons/fa6";
import { TbWorld } from "react-icons/tb";

const Signup = () => {
  const [step, setStep] = useState(1);
  const [travelFrequency, setTravelFrequency] = useState("frequently");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    countryCode: "+91",
    kycCountry: "",
    idType: "",
    idFile: null,
    profilePhoto: null,
    bio: "",
  });
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleMobileChange = (value) => {
    if (/^\d*$/.test(value) && value.length <= 10) {
      handleInputChange("mobile", value);
    } else if (!/^\d*$/.test(value)) {
      setErrors((prev) => ({ ...prev, mobile: "Only numbers are allowed" }));
    }
  };

  const handleOtpChange = (index, value) => {
    if (/^\d*$/.test(value) && value.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 3) {
        document.getElementById(`signup-otp-${index + 1}`).focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`signup-otp-${index - 1}`).focus();
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email";
    if (formData.mobile.length !== 10)
      newErrors.mobile = "Mobile number must be 10 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const renderStep1 = () => (
    <>
      <div className="form-control w-full mb-4">
        <label className="label">
          <span className="label-text text-primary pb-1">Full Name</span>
        </label>
        <div className="relative text-info">
          <span className="absolute inset-y-0 left-3 flex items-center">
            <FaUser />
          </span>
          <input
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => handleInputChange("name", e.target.value)}
            className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
          />
        </div>
        {errors.name && (
          <span className="text-red-500 text-sm mt-1">{errors.name}</span>
        )}
      </div>

      <div className="form-control w-full mb-4">
        <label className="label">
          <span className="label-text text-primary pb-1">Email</span>
        </label>
        <div className="relative text-info">
          <span className="absolute inset-y-0 left-3 flex items-center">
            <FaEnvelope />
          </span>
          <input
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
          />
        </div>
        {errors.email && (
          <span className="text-red-500 text-sm mt-1">{errors.email}</span>
        )}
      </div>

      <div className="form-control w-full mb-6">
        <label className="label">
          <span className="label-text text-primary pb-1">Mobile Number</span>
        </label>
        <div className="flex gap-2">
          <select
            value={formData.countryCode}
            onChange={(e) => handleInputChange("countryCode", e.target.value)}
            className="select border border-white/30 bg-white/50 text-primary w-20"
          >
            <option value="+91">+91</option>
            <option value="+1">+1</option>
            <option value="+44">+44</option>
          </select>
          <div className="relative text-info flex-1">
            <span className="absolute inset-y-0 left-3 flex items-center">
              <FaPhone />
            </span>
            <input
              type="text"
              placeholder="9876543210"
              value={formData.mobile}
              onChange={(e) => handleMobileChange(e.target.value)}
              className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
            />
          </div>
        </div>
        {errors.mobile && (
          <span className="text-red-500 text-sm mt-1">{errors.mobile}</span>
        )}
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="btn border border-primary bg-accent hover:bg-primary text-white h-14 tracking-wider"
      >
        Next
      </button>
    </>
  );

  const renderStep2 = () => (
    <>
      {/* <div className="text-center mb-6">
        <h3 className="text-primary text-lg mb-2">KYC Verification</h3>
        <p className="text-info text-sm">Upload your identity documents</p>
      </div> */}

      <div className="form-control w-full mb-4">
        <label className="label">
          <span className="label-text text-primary pb-1">
            Select your Country
          </span>
        </label>
        <div className="relative text-info">
          <span className="absolute inset-y-0 left-3 flex items-center z-10">
            <TbWorld />
          </span>
          <select
            value={formData.kycCountry}
            onChange={(e) => handleInputChange("kycCountry", e.target.value)}
            className="select border border-white/30 bg-white/50 text-primary w-full pl-10"
          >
            <option value="" hidden>
              Choose your country
            </option>
            <option value="India">India</option>
            <option value="USA">USA</option>
            <option value="UK">UK</option>
            <option value="Canada">Canada</option>
          </select>
        </div>
      </div>

      {formData.kycCountry === "India" ? (
        <>
          <div className="form-control w-full mb-4">
            <label className="label">
              <span className="label-text text-primary pb-1">
                Select ID Type
              </span>
            </label>
            <select
              value={formData.idType}
              onChange={(e) => handleInputChange("idType", e.target.value)}
              className="select border border-white/30 bg-white/50 text-primary w-full"
            >
              <option value="">Choose ID type</option>
              <option value="Aadhaar">Aadhaar Card</option>
              <option value="PAN">PAN Card</option>
              <option value="Voter ID">Voter ID</option>
              <option value="Driving License">Driving License</option>
            </select>
          </div>

          <div className="form-control w-full mb-6">
            <label className="label">
              <span className="label-text text-primary pb-1">
                Upload ID Card
              </span>
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => handleInputChange("idFile", e.target.files[0])}
              className="file-input border border-white/30 bg-white/50 text-primary w-full"
            />
          </div>
        </>
      ) : (
        <div className="form-control w-full mb-6">
          <label className="label">
            <span className="label-text text-primary pb-1">
              Upload Passport
            </span>
          </label>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => handleInputChange("idFile", e.target.files[0])}
            className="file-input border border-white/30 bg-white/50 text-primary w-full"
          />
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setStep(1)}
          className="btn flex-1 border border-primary bg-white/50 text-primary h-14"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(3)}
          className="btn flex-1 border border-primary bg-accent hover:bg-primary text-white h-14"
        >
          Continue
        </button>
      </div>
    </>
  );

  const renderStep3 = () => (
    <form className="flex-1 flex flex-col">
      {/* {renderFileUpload("Upload Profile Photo", "profilePhoto")} */}

      <div className="space-y-6">
        {/* Profile Photo Section */}
        <div className="flex flex-col items-center gap-2">
          <label className="text-primary self-start font-semibold">
            Profile Photo
          </label>
          <div className="avatar placeholder">
            <div className="bg-white/30 text-neutral-content rounded-full w-24 border-2  border-white/50">
              <span className="text-3xl "></span>
            </div>
          </div>
          <button className="btn btn-xs bg-white/20 border-none text-primary hover:bg-white/40">
            Open Camera
          </button>
        </div>

        {/* Short Bio */}
        <div className="">
          <label className="label label-text text-primary">Short Bio</label>
        </div>
        <textarea
          className="textarea textarea-bordered bg-white/10  placeholder-white/70  focus:border-teal-400"
          placeholder="Tell us about yourself and your travel style..."
        ></textarea>

        {/* Languages - Checkbox/Chips */}
        <div>
          <label className="label-text text-primary block mb-2">
            Languages you speak
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              "English",
              "Hindi",
              "French",
              "German",
              "Chinese",
              "Japanese",
            ].map((lang) => (
              <div
                key={lang}
                className="badge  bg-white text-primary border-none py-4 px-4 font-medium cursor-pointer hover:bg-teal-100"
              >
                {lang}
              </div>
            ))}
          </div>
        </div>

        {/* Travel Frequency */}
        <div>
          <label className="label-text text-primary font-semibold block mb-2">
            How often do you travel?
          </label>
          <div className="flex gap-4">
            {["frequently", "Occasionally", "Rarely"].map((option) => (
              <label
                key={option}
                className="flex items-center gap-2 cursor-pointer text-primary text-sm"
              >
                <input
                  type="radio"
                  name="travel"
                  className="radio radio-xs  radio-primary"
                  checked={travelFrequency === option}
                  onChange={() => setTravelFrequency(option)}
                />
                <span className="capitalize">{option}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-auto">
        <button
          type="button"
          onClick={() => setStep(2)}
          className="btn flex-1 border border-primary bg-white/50 text-primary h-14"
        >
          Back
        </button>
        <button
          type="submit"
          className="btn flex-1 border border-primary bg-accent hover:bg-primary text-white h-14"
        >
          Complete Signup
        </button>
      </div>
    </form>
  );

  return (
    <div className="flex-1 flex flex-col">
      <div className="mb-6">
        <div className="flex justify-center items-center gap-20 mb-4">
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                step >= 1 ? "bg-primary" : "bg-gray-300"
              }`}
            >
              1
            </div>
            <span
              className={`text-xs mt-2 ${
                step >= 1 ? "text-primary" : "text-gray-400"
              }`}
            >
              Basic Info
            </span>
          </div>
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                step >= 2 ? "bg-primary" : "bg-gray-300"
              }`}
            >
              2
            </div>
            <span
              className={`text-xs mt-2 ${
                step >= 2 ? "text-primary" : "text-gray-400"
              }`}
            >
              KYC Verification
            </span>
          </div>
          <div className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                step >= 3 ? "bg-primary" : "bg-gray-300"
              }`}
            >
              3
            </div>
            <span
              className={`text-xs mt-2 ${
                step >= 3 ? "text-primary" : "text-gray-400"
              }`}
            >
              Profile Setup
            </span>
          </div>
        </div>
      </div>

      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
    </div>
  );
};

export default Signup;
