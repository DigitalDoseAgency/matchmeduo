import React, { useState } from "react";
import { FiUpload, FiArrowLeft } from "react-icons/fi";
import axios from "axios";
import toast from "react-hot-toast";
import { API_PATHS } from "@utils/config";
import useUserStore from "@stores/user-store";

const TicketForm = ({ onBack, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    subject: "",
    description: "",
    contactMode: "Email",
    contact: "",
    images: [],
  });
  const { accessToken } = useUserStore();

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFormData((prev) => {
        const updatedImages = [...prev.images];
        newFiles.forEach((file) => {
          if (updatedImages.length < 2) {
            updatedImages.push(file);
          } else {
            toast.error("Maximum 2 attachments allowed");
            return;
          }
        });
        return { ...prev, images: updatedImages };
      });
      e.target.value = null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.category ||
      !formData.subject ||
      !formData.description ||
      !formData.contact
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (formData.contactMode === "Phone" && formData.contact.length !== 10) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        API_PATHS.TICKET.CREATE_TICKET,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${accessToken}`,
          },
          formSerializer: {
            indexes: null,
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        toast.success("Ticket created successfully");
        setFormData({
          category: "",
          subject: "",
          description: "",
          contactMode: "Email",
          contact: "",
          images: [],
        });
        onSuccess();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 space-y-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="mb-6">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back</span>
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Create a Support Ticket
            </h2>
            <p className="text-sm text-teal-600">
              Report a issue or ask for a help.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            encType="multipart/form-data"
          >
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Issue Category
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      handleInputChange("category", e.target.value)
                    }
                    className="select select-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                  >
                    <option value="" disabled>
                      Select category
                    </option>
                    <option value="Payment Issue">Payment Issue</option>
                    <option value="Profile creation">Profile creation</option>
                    <option value="Trip creation">Trip creation</option>
                    <option value="Login Issue">Login Issue</option>
                  </select>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Issue Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Issue Subject*
                    </label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) =>
                        handleInputChange("subject", e.target.value)
                      }
                      placeholder="Eg. Payment deducted but play not upgraded"
                      className="input input-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description*
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        handleInputChange("description", e.target.value)
                      }
                      placeholder="Please explain your issue in details"
                      rows="6"
                      className="textarea textarea-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500 resize-none"
                    ></textarea>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attachments (optional) - Max 2
                </label>
                <div
                  onClick={() =>
                    document.getElementById("ticket-attachment").click()
                  }
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors cursor-pointer"
                >
                  <input
                    type="file"
                    id="ticket-attachment"
                    className="hidden"
                    name="images"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    multiple
                  />
                  <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 mb-1">
                    {formData.images && formData.images.length > 0
                      ? formData.images.map((f) => f.name).join(", ")
                      : "Click to Upload or Drag & drop"}
                  </p>
                  <p className="text-xs text-gray-400">PDF, JPG upto 5MB</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Ticket settings
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Contact Mode
                  </label>
                  <select
                    value={formData.contactMode}
                    onChange={(e) => {
                      handleInputChange("contactMode", e.target.value);
                      handleInputChange("contact", "");
                    }}
                    className="select select-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                  >
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter contact detail
                  </label>
                  <input
                    type={formData.contactMode === "Email" ? "email" : "text"}
                    value={formData.contact}
                    onChange={(e) => {
                      let val = e.target.value;
                      if (formData.contactMode === "Phone") {
                        if (!/^\d*$/.test(val)) return;
                        if (val.length > 10) return;
                      }
                      handleInputChange("contact", val);
                    }}
                    placeholder={
                      formData.contactMode === "Email"
                        ? "priyasharma@gmail.com"
                        : "9876543210"
                    }
                    className="input input-bordered w-full bg-white border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn bg-teal-600 hover:bg-teal-700 text-white w-full border-0 normal-case disabled:bg-teal-400"
                >
                  {isSubmitting ? "Submitting..." : "Submit ticket"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TicketForm;
