import { toast } from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { FiArrowLeft, FiEye, FiEdit } from "react-icons/fi";
import { useNavigate } from "react-router";
import PlanDeatils from "@components/Admin/PlanDeatils.jsx";
import { API_PATHS } from "@utils/config";
import axios from "axios";
import useAdminStore from "@stores/admin-store";

const SubscriptionsPlan = () => {
  const navigate = useNavigate();
  const { accessToken } = useAdminStore();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusModal, setStatusModal] = useState({ show: false, plan: null });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get(API_PATHS.SUBSCRIPTION.GET_ALL_PLANS, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setPlans(response.data.data);
    } catch (error) {
      console.error("Error fetching plans:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async () => {
    const { plan } = statusModal;
    try {
      await axios.patch(
        API_PATHS.SUBSCRIPTION.UPDATE_STATUS(plan._id),
        { isActive: !plan.isActive },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      toast.success(
        `Plan ${!plan.isActive ? "activated" : "deactivated"} successfully`,
      );
      setStatusModal({ show: false, plan: null });
      fetchPlans();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleBestsellerToggle = async (planId, currentStatus) => {
    try {
      await axios.patch(
        API_PATHS.SUBSCRIPTION.UPDATE_PLAN(planId),
        { isBestseller: !currentStatus },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      fetchPlans();
    } catch (error) {
      console.error("Error updating bestseller:", error);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-8 font-sans w-full">
      {selectedPlan ? (
        <PlanDeatils
          plan={selectedPlan}
          onBack={() => setSelectedPlan(null)}
          onEdit={(plan) =>
            navigate("/admin/subscriptionplanform", { state: { plan } })
          }
        />
      ) : (
        <>
          {/* Header section */}
          <div className="mb-8 flex justify-between items-start">
            <div className="flex items-start gap-4">
              <button
                onClick={() => navigate(-1)}
                className="mt-1 p-2 bg-transparent hover:bg-gray-200 rounded-full transition-colors flex items-center justify-center -ml-2 text-[#1a4f4c]"
              >
                <FiArrowLeft size={25} />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-[#1a4f4c] mb-1 tracking-tight">
                  Plan Management
                </h1>
                <p className="text-gray-400 text-sm">
                  Create and manage all subscription plans
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/admin/subscriptionplanform")}
              className="bg-[#2a7a76] hover:bg-[#20635f] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              Add new plan
            </button>
          </div>

          {/* Top Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-[#f0f5ff] rounded-xl p-5 border border-blue-200">
              <h3 className="text-blue-500 font-semibold text-sm mb-1">
                Total Plan
              </h3>
              <p className="text-blue-600 text-2xl font-bold">
                {plans.length || 0}
              </p>
            </div>

            {plans.map((plan, idx) => {
              return (
                <div
                  className="bg-green-200  rounded-xl p-5 border border-green-400"
                  key={idx}
                >
                  <h3 className="text-green-700 font-semibold text-sm mb-1">
                    {plan.planName}
                  </h3>
                  <p className="text-green-700 text-2xl font-bold">
                    {plan.subscribers || 0}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Table Header Area */}
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
              <h2 className="text-lg font-bold text-[#1a4f4c]">All Plans</h2>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-800">
                    <th className="py-4 px-6 font-bold text-sm bg-white pl-8">
                      Plan Name
                    </th>
                    <th className="py-4 px-6 font-bold text-sm bg-white">
                      Price (INR)
                    </th>
                    <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                      Date created
                    </th>
                    <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                      Subscribers
                    </th>
                    <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                      Status
                    </th>
                    <th className="py-4 px-6 font-bold text-sm bg-white text-center">
                      Bestseller
                    </th>
                    <th className="py-4 px-6 font-bold text-sm bg-white text-center pr-8">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-8 text-center text-gray-500"
                      >
                        Loading plans...
                      </td>
                    </tr>
                  ) : plans.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-8 text-center text-gray-500"
                      >
                        No plans found
                      </td>
                    </tr>
                  ) : (
                    plans.map((plan) => (
                      <tr
                        key={plan._id}
                        className="hover:bg-gray-50/50 transition-colors border-b-gray-50"
                      >
                        <td className="py-6 px-6 pl-8 text-sm font-semibold whitespace-nowrap bg-white text-primary">
                          {plan.planName}
                        </td>
                        <td className="py-6 px-6 text-sm text-accent font-semibold whitespace-nowrap bg-white">
                          {plan.price?.find((p) => p.currency === "INR")?.value
                            ? `Rs ${plan.price.find((p) => p.currency === "INR").value}`
                            : "FREE"}
                        </td>
                        <td className="py-6 px-6 text-sm text-accent font-medium whitespace-nowrap bg-white text-center">
                          {new Date(plan.createdAt).toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </td>
                        <td className="py-6 px-6 text-sm text-accent font-semibold whitespace-nowrap bg-white text-center">
                          {plan.subscribers || 0}
                        </td>
                        <td className="py-6 px-6 bg-white text-center">
                          <button
                            onClick={() => setStatusModal({ show: true, plan })}
                            className={`inline-flex items-center px-8 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                              plan.isActive
                                ? "bg-[#1bb261] hover:bg-green-600 text-white"
                                : "bg-gray-300 hover:bg-gray-400 text-gray-700"
                            }`}
                          >
                            {plan.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="py-6 px-6 bg-white text-center">
                          <input
                            type="checkbox"
                            className="toggle toggle-success"
                            checked={plan.isBestseller || false}
                            onChange={() =>
                              handleBestsellerToggle(
                                plan._id,
                                plan.isBestseller,
                              )
                            }
                          />
                        </td>
                        <td className="py-6 px-6 bg-white pr-8">
                          <div className="flex items-center justify-center gap-4">
                            <button
                              className="text-gray-400 hover:text-gray-600 transition-colors"
                              onClick={() => setSelectedPlan(plan)}
                            >
                              <FiEye className="w-4 h-4" />
                            </button>
                            <button
                              className="text-indigo-400 hover:text-indigo-600 transition-colors"
                              onClick={() =>
                                navigate("/admin/subscriptionplanform", {
                                  state: { plan },
                                })
                              }
                            >
                              <FiEdit className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Status Confirmation Modal */}
      {statusModal.show && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-bold text-lg text-[#1a4f4c] mb-2">
              Change Status
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to{" "}
              <span className="font-semibold text-gray-700">
                {statusModal.plan?.isActive ? "Deactivate" : "activate"}
              </span>{" "}
              <span className="font-semibold text-[#1a4f4c]">
                {statusModal.plan?.planName}
              </span>
              ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setStatusModal({ show: false, plan: null })}
                className="px-4 py-2 rounded-lg text-sm border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusToggle}
                className={`px-4 py-2 rounded-lg text-sm text-white font-medium transition-colors ${
                  statusModal.plan?.isActive
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-[#2a7a76] hover:bg-[#20635f]"
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionsPlan;
