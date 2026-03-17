import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FiPlus } from "react-icons/fi";
import { BiEdit, BiTrash, BiCube } from "react-icons/bi";

import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";

const AddOns = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [addOnToEdit, setAddOnToEdit] = useState(null);
  const [addOnToDelete, setAddOnToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [addOnsData, setAddOnsData] = useState([]);
  const { accessToken } = useAdminStore();

  const fetchAddOns = async () => {
    try {
      const response = await axios.get(API_PATHS.ADDONS.GET_ALL_ADDONS, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (response) {
        setAddOnsData(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching add-ons:", error);
      toast.error("Failed to load add-ons.");
    }
  };

  useEffect(() => {
    fetchAddOns();
  }, [accessToken]);

  const [formData, setFormData] = useState({
    name: "",
    priceINR: "",
    priceUSD: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateAddOn = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.priceINR || !formData.priceUSD) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      const payload = {
        name: formData.name,
        price: [
          { currency: "INR", value: formData.priceINR },
          { currency: "USD", value: formData.priceUSD },
        ],
      };

      const response = await axios.post(
        API_PATHS.ADDONS.CREATE_ADDON,
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      if (response) {
        toast.success(response.data.message);
        setFormData({ name: "", priceINR: "", priceUSD: "" });
        setIsModalOpen(false);
        fetchAddOns();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create Add-On");
      console.error("Error creating add-on:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (addOn) => {
    setAddOnToEdit(addOn);
    setFormData({
      name: addOn.name,
      priceINR: addOn.price?.find((p) => p.currency === "INR")?.value || "",
      priceUSD: addOn.price?.find((p) => p.currency === "USD")?.value || "",
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateAddOn = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.priceINR || !formData.priceUSD) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      const payload = {
        name: formData.name,
        price: [
          { currency: "INR", value: formData.priceINR },
          { currency: "USD", value: formData.priceUSD },
        ],
      };

      const addOnId = addOnToEdit._id;
      const response = await axios.patch(
        API_PATHS.ADDONS.UPDATE_ADDON(addOnId),
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      if (response) {
        toast.success(response.data?.message || "Add-On updated successfully");
        setFormData({ name: "", priceINR: "", priceUSD: "" });
        setIsEditModalOpen(false);
        setAddOnToEdit(null);
        fetchAddOns();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update Add-On");
      console.error("Error updating add-on:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (addOn) => {
    setAddOnToDelete(addOn);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!addOnToDelete) return;
    
    try {
      setIsLoading(true);
      const addOnId = addOnToDelete._id || addOnToDelete.id;
      const response = await axios.delete(
        API_PATHS.ADDONS.DELETE_ADDON(addOnId),
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      
      if (response) {
        toast.success(response.data?.message || "Add-On deleted successfully");
        setIsDeleteModalOpen(false);
        setAddOnToDelete(null);
        fetchAddOns();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete Add-On");
      console.error("Error deleting add-on:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-base-100 min-h-screen text-base-content font-poppins">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center gap-5">
          <div>
            <h1 className="text-3xl font-bold font-playfair text-primary">
              Add-Ons Management
            </h1>
            <p className="text-gray-500 mt-1">
              Create, monitor, and manage premium add-ons.
            </p>
          </div>
        </div>
        <button
          className="btn bg-primary hover:opacity-90 text-white border-none rounded-box shadow-md font-medium px-6"
          onClick={() => {
            setFormData({ name: "", priceINR: "", priceUSD: "" });
            setIsModalOpen(true);
          }}
        >
          <FiPlus className="text-xl mr-1" />
          Create Add-On
        </button>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-white border border-base-300 shadow-sm rounded-box hover:shadow-md transition-shadow">
          <div className="card-body p-6 flex flex-row items-center gap-4">
            <p className="text-sm text-gray-500 font-medium">Total Add-Ons</p>
            <h3 className="text-2xl font-bold text-primary">
              {addOnsData.length}
            </h3>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl  border border-bordergray overflow-hidden">
        {/* Table Header Area */}
        <div className="px-6 py-5 border-b border-bordergray flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold text-[#1a4f4c]">Add-Ons List</h2>
        </div>

        {/* Table */}
        <div>
          <table className="table w-full">
            <thead>
              <tr className="border-b border-bordergray ">
                <th className="py-4 px-6">No.</th>
                <th className="py-4 px-6">AddOns Name</th>
                <th className="py-4 px-6  ">Price INR</th>
                <th className="py-4 px-6  ">Price USD</th>
                <th className="py-4 px-6  ">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {addOnsData.map((addOn, index) => (
                <tr
                  key={index}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="py-4 px-6 text-sm   whitespace-nowrap ">
                    {index + 1}
                  </td>

                  <td className="py-4 px-6 text-sm   whitespace-nowrap ">
                    {addOn.name}
                  </td>
                  <td className="py-4 px-6 text-sm   whitespace-nowrap ">
                    {addOn.price?.find((p) => p.currency === "INR")?.value
                      ? `Rs ${addOn.price.find((p) => p.currency === "INR").value}`
                      : "FREE"}
                  </td>
                  <td className="py-4 px-6 text-sm   whitespace-nowrap ">
                    {addOn.price?.find((p) => p.currency === "USD")?.value
                      ? `$ ${addOn.price.find((p) => p.currency === "USD").value}`
                      : "FREE"}
                  </td>

                  <td className="space-x-3">
                    <button 
                      className="text-blue-500"
                      onClick={() => handleEditClick(addOn)}
                    >
                      <BiEdit size={20} />
                    </button>
                    <button 
                      className="text-red-500"
                      onClick={() => handleDeleteClick(addOn)}
                    >
                      <BiTrash size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {addOnsData.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <BiCube className="text-5xl text-gray-300 mb-3" />
                      <p className="text-lg font-medium">No Add-Ons found</p>
                      <p className="text-sm">
                        Try adjusting your search criteria
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Add-On Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-99 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-primary px-6 py-5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white font-playfair">
                  Create New Add-On
                </h2>
                <p className="text-white/70 text-xs mt-0.5">
                  Fill in the details below to add a new feature.
                </p>
              </div>
              <button
                className="text-white/80 hover:text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <form className="px-6 py-6 space-y-5" onSubmit={handleCreateAddOn}>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Add-On Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Profile Spotlight"
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Price (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      ₹
                    </span>
                    <input
                      type="number"
                      name="priceINR"
                      value={formData.priceINR}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      className="w-full h-11 pl-8 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Price ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      $
                    </span>
                    <input
                      type="number"
                      name="priceUSD"
                      value={formData.priceUSD}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      className="w-full h-11 pl-8 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  className="flex-1 h-11 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition flex items-center justify-center"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="loading loading-spinner loading-sm"></span>
                  ) : (
                    "Save Add-On"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Add-On Modal */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-[99] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-primary px-6 py-5 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white font-playfair">
                  Edit Add-On
                </h2>
                <p className="text-white/70 text-xs mt-0.5">
                  Update the details of the selected add-on.
                </p>
              </div>
              <button
                className="text-white/80 hover:text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                onClick={() => setIsEditModalOpen(false)}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <form className="px-6 py-6 space-y-5" onSubmit={handleUpdateAddOn}>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">
                  Add-On Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Profile Spotlight"
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Price (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      ₹
                    </span>
                    <input
                      type="number"
                      name="priceINR"
                      value={formData.priceINR}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      className="w-full h-11 pl-8 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Price ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                      $
                    </span>
                    <input
                      type="number"
                      name="priceUSD"
                      value={formData.priceUSD}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      className="w-full h-11 pl-8 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  className="flex-1 h-11 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition flex items-center justify-center"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="loading loading-spinner loading-sm"></span>
                  ) : (
                    "Update Add-On"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-[99] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mb-4">
              <BiTrash className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-poppins">
              Delete Add-On
            </h3>
            <p className="text-gray-500 mb-6 text-sm font-poppins">
              Are you sure you want to delete <span className="font-semibold text-gray-800">"{addOnToDelete?.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                className="flex-1 h-11 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 h-11 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition flex items-center justify-center"
                onClick={handleConfirmDelete}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddOns;
