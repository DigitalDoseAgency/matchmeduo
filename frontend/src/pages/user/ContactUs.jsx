import Hero from "@components/shared/Hero";
import React, { useState } from "react";
import {
  FaEnvelope,
  FaGlobe,
  FaMapMarkerAlt,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaPhoneAlt,
} from "react-icons/fa";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
  };
  return (
    <>
      <Hero title={"Contact Us"}>
        <div className="p-20"></div>
      </Hero>
      <div className="bg-base-300/75 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 font-urbanist">
            {/* Left Section - Contact Info */}
            <div className=" p-8 rounded-lg ">
              <h2 className="text-2xl font-bold text-primary mb-6">
                Get in Touch with Our Team
              </h2>
              <p className="text-primary mb-8">
                Looking for help, support, or more details about MatchMeDuo?
                We're here to make your travel-matching experience smooth, safe,
                and enjoyable.
              </p>

              {/* Contact Details */}
              <div className="space-y-6 md:pb-4 border-b-2 border-bordergray">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-neutral rounded-full flex items-center justify-center">
                    <FaPhoneAlt className="text-white" />
                  </div>
                  <span className="text-neutral font-semibold">
                    +91 9876543210
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-neutral rounded-full flex items-center justify-center">
                    <FaEnvelope className="text-white text-sm" />
                  </div>
                  <span className="text-neutral font-semibold">
                    matchmeduo@email.com
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-neutral rounded-full flex items-center justify-center">
                    <FaGlobe className="text-white text-sm" />
                  </div>
                  <span className="text-neutral font-semibold">
                    www.matchmeduo.com
                  </span>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-2.5 bg-neutral rounded-full flex items-center justify-center">
                    <FaMapMarkerAlt className="text-white text-sm" />
                  </div>
                  <div className="text-neutral font-semibold">
                    <div>Flat 1203, Sapphire Residency, Plot No.</div>
                    <div>18, Sector 5, Andheri East, Mumbai</div>
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div className="mt-4 ">
                <p className="text-primary font-bold pb-2">
                  Follow our social media
                </p>
                <div className="flex gap-3">
                  <div className="p-2 bg-neutral rounded-full flex items-center justify-center cursor-pointer hover:bg-teal-700 transition-colors">
                    <FaFacebook className="text-white text-sm" />
                  </div>
                  <div className="p-2 bg-neutral rounded-full flex items-center justify-center cursor-pointer hover:bg-teal-700 transition-colors">
                    <FaTwitter className="text-white text-sm" />
                  </div>
                  <div className="p-2 bg-neutral rounded-full flex items-center justify-center cursor-pointer hover:bg-teal-700 transition-colors">
                    <FaInstagram className="text-white text-sm" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section - Contact Form */}
            <div className="bg-white p-8  rounded-lg shadow-2xl my-auto">
              <h3 className="text-xl font-semibold text-neutral mb-6">
                Send us a message
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="input input-bordered w-full bg-gray-50"
                    required
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name*"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="input input-bordered w-full bg-gray-50"
                    required
                  />
                </div>

                {/* Email */}
                <input
                  type="email"
                  name="email"
                  placeholder="Email*"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input input-bordered w-full bg-gray-50"
                  required
                />

                {/* Phone */}
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number*"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="input input-bordered w-full bg-gray-50"
                  required
                />

                {/* Message */}
                <textarea
                  name="message"
                  placeholder="Your message..."
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="4"
                  className="textarea textarea-bordered w-full bg-gray-50 resize-none"
                  required
                ></textarea>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn bg-teal-600 hover:bg-teal-700 text-white w-full border-none"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUs;
