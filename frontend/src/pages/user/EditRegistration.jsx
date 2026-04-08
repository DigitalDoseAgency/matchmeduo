import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
} from "react-icons/fa";
import { API_PATHS, BASE_URL } from "@utils/config";
import logodark from "@assets/logodark.png";

const StatusBadge = ({ status }) => {
  if (status === "verified")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-success">
        <FaCheckCircle /> Verified
      </span>
    );
  if (status === "rejected")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-error">
        <FaTimesCircle /> Rejected — re-upload required
      </span>
    );
  return (
    <span className="flex items-center gap-1 text-xs font-semibold text-warning">
      <FaClock /> Pending review
    </span>
  );
};

const EditRegistration = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(API_PATHS.USER.USER_BY_ID(id));
        const u = res.data.data;
        setFormData({
          firstname: u.firstname || "",
          lastname: u.lastname || "",
          email: u.email || "",
          number: u.number || "",
          country: u.country || "",
          idType: u.idType || "",
          passport: null,
          idDoc: null,
          _existingPassport: u.passport || null,
          _existingIdDoc: u.idDoc || null,
          _passportVerified: u.passportVerified,
          _idDocVerified: u.idDocVerified,
        });
      } catch {
        toast.error("Failed to load user data. Invalid or expired link.");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      const skip = [
        "passport",
        "idDoc",
        "_existingPassport",
        "_existingIdDoc",
        "_passportVerified",
        "_idDocVerified",
      ];
      Object.entries(formData).forEach(([key, val]) => {
        if (skip.includes(key)) return;
        data.append(key, val);
      });
      if (formData.passport) data.append("passport", formData.passport);
      if (formData.idDoc) data.append("idDoc", formData.idDoc);

      const res = await axios.patch(
        API_PATHS.USER.EDIT_REGISTRATION(id),
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      toast.success(res.data.message);
      setTimeout(() => navigate("/"), 2000);
    } catch (error) {
      toast.error(error.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-base-200">
        <div className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-base-200">
        <p className="text-error font-medium">Invalid or expired link.</p>
      </div>
    );
  }

  const passportRejected = formData._passportVerified === "rejected";
  const idDocRejected = formData._idDocVerified === "rejected";

  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      {/* Header */}
      <header className="w-full px-8 py-4 flex justify-center items-center">
        <img src={logodark} alt="MatchMeDuo" className="h-12 object-contain" />
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl bg-white rounded-2xl shadow-md overflow-hidden">
          {/* Card Header */}
          <div className="px-8 pt-6 pb-4 border-b border-base-200">
            <h1 className="text-lg font-bold text-primary">
              Re-submit Registration
            </h1>
            <p className="text-sm text-neutral mt-1">
              Re-upload your rejected documents to complete verification.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-5">
            {/* Name Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-primary font-medium">
                    First Name
                  </span>
                </label>
                <div className="relative text-info">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <FaUser size={13} />
                  </span>
                  <input
                    type="text"
                    value={formData.firstname}
                    className="input input-bordered w-full  text-primary bg-base-200"
                    disabled
                  />
                </div>
              </div>
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-primary font-medium">
                    Last Name
                  </span>
                </label>
                <div className="relative text-info">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <FaUser size={13} />
                  </span>
                  <input
                    type="text"
                    value={formData.lastname}
                    className="input input-bordered w-full text-primary bg-base-200"
                    disabled
                  />
                </div>
              </div>
            </div>

            {/* Email & Phone Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-primary font-medium">
                    Email
                  </span>
                </label>
                <div className="relative text-info">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <FaEnvelope size={13} />
                  </span>
                  <input
                    type="email"
                    value={formData.email}
                    className="input input-bordered w-full  text-primary bg-base-200"
                    disabled
                  />
                </div>
              </div>
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-primary font-medium">
                    Phone Number
                  </span>
                </label>
                <div className="relative text-info">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <FaPhone size={13} />
                  </span>
                  <input
                    type="text"
                    value={formData.number}
                    className="input input-bordered w-full  text-primary bg-base-200"
                    disabled
                  />
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="divider text-xs text-primary/60 font-semibold my-1">
              DOCUMENTS
            </div>

            {/* Passport */}
            <div
              className={`rounded-xl border-2 p-4 ${passportRejected ? "border-error/40 bg-error/5" : "border-base-300 bg-base-200 opacity-60"}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-primary text-sm">
                  Passport
                </span>
                <StatusBadge status={formData._passportVerified} />
              </div>
              {formData._existingPassport && !formData.passport && (
                <img
                  src={`${BASE_URL}/${formData._existingPassport}`}
                  alt="Current passport"
                  className="w-28 h-18 object-cover rounded-lg border border-base-300 mb-3"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}
              {formData.passport && (
                <img
                  src={URL.createObjectURL(formData.passport)}
                  alt="New passport"
                  className="w-28 h-18 object-cover rounded-lg border border-base-300 mb-3"
                />
              )}
              {passportRejected ? (
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleChange("passport", e.target.files[0])}
                  className="file-input file-input-sm file-input-bordered w-full text-primary"
                />
              ) : (
                <div className="flex items-center gap-2 text-xs text-neutral">
                  <FaCheckCircle className="text-success" />
                  <span>This document is not editable</span>
                </div>
              )}
            </div>

            {/* ID Doc — India only */}
            {formData.country === "India" && (
              <div
                className={`rounded-xl border-2 p-4 ${idDocRejected ? "border-error/40 bg-error/5" : "border-base-300 bg-base-200 opacity-60"}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-primary text-sm">
                    {formData.idType
                      ? formData.idType.replace(/_/g, " ").toUpperCase()
                      : "ID Document"}
                  </span>
                  <StatusBadge status={formData._idDocVerified} />
                </div>
                {formData._existingIdDoc && !formData.idDoc && (
                  <img
                    src={`${BASE_URL}/${formData._existingIdDoc}`}
                    alt="Current ID"
                    className="w-28 h-18 object-cover rounded-lg border border-base-300 mb-3"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
                {formData.idDoc && (
                  <img
                    src={URL.createObjectURL(formData.idDoc)}
                    alt="New ID"
                    className="w-28 h-18 object-cover rounded-lg border border-base-300 mb-3"
                  />
                )}
                {idDocRejected ? (
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleChange("idDoc", e.target.files[0])}
                    className="file-input file-input-sm file-input-bordered w-full text-primary"
                  />
                ) : (
                  <div className="flex items-center gap-2 text-xs text-neutral">
                    <FaCheckCircle className="text-success" />
                    <span>This document is not editable</span>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="btn w-full btn-primary hover:bg-accent  border-none h-12 text-sm tracking-wide"
              disabled={submitting || (!passportRejected && !idDocRejected)}
            >
              {submitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : !passportRejected && !idDocRejected ? (
                "No rejected documents to re-submit"
              ) : (
                "Re-submit for Review"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditRegistration;
