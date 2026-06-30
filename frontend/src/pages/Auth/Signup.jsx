import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { FaPhone, FaUser, FaEnvelope, FaLock } from "react-icons/fa6";
import { TbUserCircle, TbWorld } from "react-icons/tb";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { API_PATHS } from "@utils/config";
import countryCodes from "@assets/countrycodes.json";

const Signup = ({ onSignupSuccess }) => {
  const [step, setStep] = useState(1);
  const [profilePreview, setProfilePreview] = useState(null);

  const [searchParams] = useSearchParams();
  const refCode = searchParams.get("ref") || "";

  const [isDisabled, setIsDisabled] = useState(false);
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    mobile: "",
    countryCode: "",
    country: "",
    state: "",
    idType: "",
    idDoc: null,
    passport: null,
    profilePhoto: null,
    bio: "",
    languages: [],
    travelFrequency: "frequently",
    ref: refCode,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (refCode) {
      setFormData((prev) => ({ ...prev, ref: refCode }));
    }
  }, [refCode]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "countryCode") {
      const selectedCountry = countryCodes.find(
        (country) => country.code === value,
      );
      if (selectedCountry) {
        setFormData((prev) => ({
          ...prev,
          [field]: value,
          country: selectedCountry.name,
        }));
      }
    }

    if (field === "profilePhoto" && value) {
      const previewUrl = URL.createObjectURL(value);
      setProfilePreview(previewUrl);
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleMobileChange = (value) => {
    if (!/^\d*$/.test(value)) {
      setErrors((prev) => ({ ...prev, mobile: "Only numbers are allowed" }));
      return;
    }
    if (formData.countryCode === "+91" && value.length > 10) return;
    handleInputChange("mobile", value);
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.firstname || "")
      newErrors.firstname = "First name is required";
    if (!formData.lastname || "") newErrors.lastname = "Last name is required";
    if (!formData.email || "") newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (!formData.confirmPassword)
      newErrors.confirmPassword = "Confirm password is required";
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    if (!formData.age) newErrors.age = "Age is required";
    else if (formData.age < 18 || formData.age > 100)
      newErrors.age = "Age must be between 18 and 100";
    if (!formData.gender) newErrors.gender = "Gender is required";
    if (formData.countryCode === "+91" && formData.mobile.length !== 10)
      newErrors.mobile = "Mobile number must be 10 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      // Auto-set country based on selected country code if not already set
      if (formData.countryCode && !formData.country) {
        const selectedCountry = countryCodes.find(
          (country) => country.code === formData.countryCode,
        );
        if (selectedCountry) {
          setFormData((prev) => ({
            ...prev,
            country: selectedCountry.country,
          }));
        }
      }
      setStep(2);
    }
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.country) newErrors.country = "Country is required";

    if (formData.country === "India") {
      if (!formData.idType) newErrors.idType = "ID type is required for India";
      if (!formData.idDoc) newErrors.idDoc = "ID document is required";
    }

    if (!formData.passport) newErrors.passport = "Passport is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStep2Next = () => {
    if (validateStep2()) {
      setStep(3);
    }
  };

  const toggleLanguage = (lang) => {
    const updatedLanguages = formData.languages.includes(lang)
      ? formData.languages.filter((l) => l !== lang)
      : [...formData.languages, lang];
    handleInputChange("languages", updatedLanguages);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    //console.log("Form submitted:", formData);

    setIsDisabled(true);
    try {
      const response = await axios.post(API_PATHS.AUTH.REGISTRATION, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log(response);
      if (response.status === 201) {
        toast.success(response.data.message);
        setFormData({
          firstname: "",
          lastname: "",
          email: "",
          password: "",
          confirmPassword: "",
          age: "",
          gender: "",
          mobile: "",
          countryCode: "",
          country: "",
          state: "",
          idType: "",
          idDoc: null,
          profilePhoto: null,
          bio: "",
          languages: [],
          travelFrequency: "frequently",
        });
        onSignupSuccess();
      }
    } catch (error) {
      console.log(error);
      // console.error("Error during registration:", error);
      setIsDisabled(false);
      if (error instanceof AxiosError) {
        toast.error(error.response?.data?.message || "Registration failed");
      } else {
        toast.error("An unexpected error occurred");
      }
    }

    // Add your form submission logic here
  };

  const renderStep1 = () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleNext();
      }}
    >
      <div className="flex gap-4 mb-4">
        <div className="form-control w-full">
          <label className="label">
            <span className="label-text text-primary pb-1">First Name</span>
          </label>
          <div className="relative text-info">
            <span className="absolute inset-y-0 left-3 flex items-center">
              <FaUser />
            </span>
            <input
              type="text"
              placeholder="Enter first name"
              value={formData.firstname}
              onChange={(e) => handleInputChange("firstname", e.target.value)}
              className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
            />
          </div>
          {errors.firstname && (
            <span className="text-red-500 text-sm mt-1">
              {errors.firstname}
            </span>
          )}
        </div>

        <div className="form-control w-full">
          <label className="label">
            <span className="label-text text-primary pb-1">Last Name</span>
          </label>
          <div className="relative text-info">
            <span className="absolute inset-y-0 left-3 flex items-center">
              <FaUser />
            </span>
            <input
              type="text"
              placeholder="Enter last name"
              value={formData.lastname}
              onChange={(e) => handleInputChange("lastname", e.target.value)}
              className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
            />
          </div>
          {errors.lastname && (
            <span className="text-red-500 text-sm mt-1">{errors.lastname}</span>
          )}
        </div>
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

      <div className="flex gap-4 mb-4">
        <div className="form-control w-full">
          <label className="label">
            <span className="label-text text-primary pb-1">Password</span>
          </label>
          <div className="relative text-info">
            <span className="absolute inset-y-0 left-3 flex items-center">
              <FaLock />
            </span>
            <input
              type="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
            />
          </div>
          {errors.password && (
            <span className="text-red-500 text-sm mt-1">{errors.password}</span>
          )}
        </div>

        <div className="form-control w-full">
          <label className="label">
            <span className="label-text text-primary pb-1">
              Confirm Password
            </span>
          </label>
          <div className="relative text-info">
            <span className="absolute inset-y-0 left-3 flex items-center">
              <FaLock />
            </span>
            <input
              type="password"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={(e) =>
                handleInputChange("confirmPassword", e.target.value)
              }
              className="w-full pl-10 text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
            />
          </div>
          {errors.confirmPassword && (
            <span className="text-red-500 text-sm mt-1">
              {errors.confirmPassword}
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <div className="form-control w-full">
          <label className="label">
            <span className="label-text text-primary pb-1">Age</span>
          </label>
          <input
            type="number"
            placeholder="Enter your age"
            min="18"
            max="100"
            value={formData.age}
            onChange={(e) => handleInputChange("age", e.target.value)}
            className="w-full text-primary border border-white/30 bg-white/50 input transition-all placeholder:text-info"
          />
          {errors.age && (
            <span className="text-red-500 text-sm mt-1">{errors.age}</span>
          )}
        </div>

        <div className="form-control w-full">
          <label className="label">
            <span className="label-text text-primary pb-1">Gender</span>
          </label>
          <select
            value={formData.gender}
            onChange={(e) => handleInputChange("gender", e.target.value)}
            className="select border border-white/30 bg-white text-primary w-full"
          >
            <option value="" hidden>
              Select gender
            </option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          {errors.gender && (
            <span className="text-red-500 text-sm mt-1">{errors.gender}</span>
          )}
        </div>
      </div>

      <div className="form-control w-full mb-6">
        <label className="label">
          <span className="label-text text-primary pb-1">Mobile Number</span>
        </label>
        <div className="flex gap-2">
          <select
            value={formData.countryCode}
            onChange={(e) => handleInputChange("countryCode", e.target.value)}
            className="select border border-white/30 bg-white text-primary w-32"
          >
            {countryCodes.map((country) => (
              <option key={country.iso} value={country.code}>
                {country.iso} {country.code}
              </option>
            ))}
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
        type="submit"
        className="btn border border-primary bg-accent hover:bg-primary text-white h-14 tracking-wider w-full "
      >
        Next
      </button>
    </form>
  );

  const renderStep2 = () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleStep2Next();
      }}
      encType="multipart/form-data"
    >
      <div className="flex gap-4 mb-4">
        <div className="form-control w-full">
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
              value={formData.country}
              onChange={(e) => handleInputChange("country", e.target.value)}
              className="select border border-white/30 bg-white text-primary w-full pl-10"
            >
              <option value="" hidden>
                Choose your country
              </option>
              {countryCodes.map((country) => (
                <option key={country.iso} value={country.country}>
                  {country.country}
                </option>
              ))}
            </select>
          </div>
          {errors.country && (
            <span className="text-red-500 text-sm mt-1">{errors.country}</span>
          )}
        </div>

        {formData.country === "India" && (
          <div className="form-control w-full">
            <label className="label">
              <span className="label-text text-primary pb-1">Select State</span>
            </label>
            <select
              value={formData.state}
              onChange={(e) => handleInputChange("state", e.target.value)}
              className="select border border-white/30 bg-white text-primary w-full"
            >
              <option value="" hidden>
                Choose your state
              </option>
              {countryCodes
                .find((c) => c.country === "India")
                ?.states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
            </select>
            {errors.state && (
              <span className="text-red-500 text-sm mt-1">{errors.state}</span>
            )}
          </div>
        )}
      </div>

      {formData.country === "India" && (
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
              className="select border border-white/30 bg-white text-primary w-full"
            >
              <option value="" hidden>
                Choose ID type
              </option>
              <option value="aadhaar">Aadhaar Card</option>
              <option value="pan">PAN Card</option>
              <option value="voter_id">Voter ID</option>
              <option value="driving_license">Driving License</option>
            </select>
            {errors.idType && (
              <span className="text-red-500 text-sm mt-1">{errors.idType}</span>
            )}
          </div>

          <div className="form-control w-full mb-6">
            <label className="label">
              <span className="label-text text-primary pb-1">
                Upload ID Card
              </span>
            </label>
            <input
              type="file"
              name="idDoc"
              accept="image/*,.pdf"
              onChange={(e) => handleInputChange("idDoc", e.target.files[0])}
              className="file-input border border-white/30 bg-white/50 text-primary w-full"
            />
            {errors.idDoc && (
              <span className="text-red-500 text-sm mt-1">{errors.idDoc}</span>
            )}
          </div>
        </>
      )}
      <div className="form-control w-full mb-6">
        <label className="label">
          <span className="label-text text-primary pb-1">Upload Passport</span>
        </label>
        <input
          type="file"
          name="passport"
          accept="image/*,.pdf"
          onChange={(e) => handleInputChange("passport", e.target.files[0])}
          className="file-input border border-white/30 bg-white/50 text-primary w-full"
        />
        {errors.passport && (
          <span className="text-red-500 text-sm mt-1">{errors.passport}</span>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setStep(1)}
          className="btn flex-1 border border-primary bg-white/50 text-primary h-14"
        >
          Back
        </button>
        <button
          type="submit"
          className="btn flex-1 border border-primary bg-accent hover:bg-primary text-white h-14"
        >
          Continue
        </button>
      </div>
    </form>
  );

  const renderStep3 = () => (
    <form
      className="flex-1 flex flex-col"
      onSubmit={handleSubmit}
      encType="multipart/form-data"
    >
      <div className="space-y-6">
        {/* Profile Photo Section */}
        <div className="flex flex-col items-center gap-2">
          <label className="text-primary self-start font-semibold">
            Profile Photo
          </label>
          <div className="avatar placeholder">
            <div className="bg-white/30 text-neutral-content rounded-full w-24 border-2 border-white/50 overflow-hidden">
              {profilePreview ? (
                <img
                  src={profilePreview}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className=" flex justify-center items-center h-full">
                  {" "}
                  <TbUserCircle className="text-bordergray" size={48} />
                </span>
              )}
            </div>
          </div>
          <input
            type="file"
            accept="image/*"
            name="profilePhoto"
            onChange={(e) =>
              handleInputChange("profilePhoto", e.target.files[0])
            }
            className="file-input file-input-xs bg-white/20 border-none text-primary"
          />
        </div>

        {/* Short Bio */}
        <div className="flex items-center gap-4">
          <label className="label-text text-primary font-semibold min-w-fit">
            Short Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => handleInputChange("bio", e.target.value)}
            className="textarea textarea-bordered bg-white/10  flex-1"
            placeholder="Tell us about yourself and your travel style..."
          ></textarea>
        </div>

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
                onClick={() => toggleLanguage(lang)}
                className={`badge border-none py-4 px-4 font-medium cursor-pointer ${
                  formData.languages.includes(lang)
                    ? "bg-primary text-white"
                    : "bg-white text-primary hover:bg-teal-100"
                }`}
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
                  checked={formData.travelFrequency === option}
                  onChange={() => handleInputChange("travelFrequency", option)}
                />
                <span className="capitalize">{option}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-5">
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
          disabled={isDisabled}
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
