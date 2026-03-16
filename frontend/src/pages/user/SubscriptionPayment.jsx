import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  FaCheck,
  FaCreditCard,
  FaMobile,
  FaUniversity,
  FaWallet,
} from "react-icons/fa";
import useUserStore from "@stores/user-store";
import axios from "axios";
import { API_PATHS } from "@utils/config";

const SubscriptionPayment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const plan = location.state?.plan;
  const { accessToken, user } = useUserStore();

  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [autoRenew, setAutoRenew] = useState(true);
  const [promoCode, setPromoCode] = useState("");
  const [promoStatus, setPromoStatus] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [addOns, setAddOns] = useState([]);
  const [selectedAddons, setSelectedAddons] = useState([]);

  const fetchAddOns = async () => {
    try {
      const response = await axios.get(API_PATHS.ADDONS.GET_ALL_ADDONS);
      if (response) {
        setAddOns(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching add-ons:", error);
    }
  };

  useEffect(() => {
    if (!accessToken) navigate("/auth", { replace: true });
    fetchAddOns();
  }, [accessToken]);

  if (!plan) {
    navigate("/subscriptions");
    return null;
  }
  const isUSD = user && user.country?.toLowerCase() !== "india";
  const currency = isUSD ? "USD" : "INR";
  const symbol = isUSD ? "$" : "₹";

  const price = plan.price.find((p) => p.currency === currency)?.value || 0;
  const offerPrice =
    plan.offerPrice.find((p) => p.currency === currency)?.value || 0;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoStatus(null);
    try {
      const res = await axios.post(API_PATHS.COUPONS.VALIDATE_COUPON, {
        couponCode: promoCode.trim(),
        planId: plan._id,
      });
      setPromoStatus({ ...res.data.data, message: res.data.message, error: null });
    } catch (err) {
      setPromoStatus({ error: err.response?.data?.message || "Invalid coupon" });
    } finally {
      setPromoLoading(false);
    }
  };

  const getDiscount = () => {
    if (!promoStatus || promoStatus.error) return 0;
    if (promoStatus.discountType === "flat")
      return isUSD ? (promoStatus.USDPrice || 0) : (promoStatus.INRPrice || 0);
    return Math.round((offerPrice * (promoStatus.discountValue || 0)) / 100);
  };

  const paymentMethods = [
    { label: "Card", icon: <FaCreditCard size={18} /> },
    { label: "UPI", icon: <FaMobile size={18} /> },
    { label: "Bank", icon: <FaUniversity size={18} /> },
    { label: "Wallet", icon: <FaWallet size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-[#dce8e8] flex items-center justify-center px-4 py-10 mt-18">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col lg:flex-row">
        {/* Left Panel - Plan Details */}
        <div className="flex-1 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                {plan.planName}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">{plan.subText}</p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-2xl font-bold text-gray-800">
                {symbol}
                {offerPrice}
              </span>
              <span className="text-gray-500 text-sm"> /{plan.duration}</span>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-semibold text-gray-700 mb-4">
              What's included
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
              {plan.benefits.map((benefit, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-sm text-gray-600"
                >
                  <FaCheck
                    className="text-teal-500 mt-0.5 shrink-0"
                    size={12}
                  />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>
          {addOns.length > 0 && (
            <div className="mt-6 border-t pt-5">
              <h4 className="font-semibold text-gray-700 mb-3">Add-ons</h4>
              <div className="grid grid-cols-2 gap-2">
                {addOns.map((addon) => {
                  const addonPrice =
                    addon.price.find((p) => p.currency === currency)?.value || 0;
                  const isSelected = selectedAddons.includes(addon._id);
                  return (
                    <label
                      key={addon._id}
                      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? "border-teal-500 bg-teal-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            setSelectedAddons((prev) =>
                              isSelected
                                ? prev.filter((id) => id !== addon._id)
                                : [...prev, addon._id],
                            )
                          }
                          className="w-4 h-4 accent-teal-500"
                        />
                        <span className="text-sm text-gray-700 font-medium">
                          {addon.name}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-teal-600 shrink-0">
                        +{symbol}{addonPrice}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Payment */}
        <div className="w-full lg:w-[420px] p-6 sm:p-8 flex flex-col gap-5">
          <h2 className="text-lg font-bold text-gray-800">
            Complete Your Subscription
          </h2>

          {/* Plan Summary */}
          <div className="bg-gray-50 rounded-xl p-4 flex justify-between items-start">
            <div>
              <p className="font-semibold text-gray-800 text-sm">
                {plan.planName}
              </p>
              <p className="text-xs text-gray-500">Billed monthly</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-teal-600 text-sm">
                {symbol}
                {offerPrice}/{plan.duration}
              </p>
              <p className="text-xs text-gray-500">Auto renew on</p>
            </div>
          </div>

          {/* Promo Code */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Promo Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter code"
                value={promoCode}
                onChange={(e) => { setPromoCode(e.target.value); setPromoStatus(null); }}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button
                onClick={handleApplyPromo}
                disabled={promoLoading || !promoCode.trim()}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                {promoLoading ? "..." : "Apply"}
              </button>
            </div>
            {promoStatus?.error && (
              <p className="text-xs text-red-500 mt-1">{promoStatus.error}</p>
            )}
            {promoStatus && !promoStatus.error && (
              <p className="text-xs text-teal-600 mt-1">
                {promoStatus.message}
                {promoStatus.discountType === "percentage" && ` — ${promoStatus.discountValue}% off`}
              </p>
            )}
          </div>

          {/* Auto Renew */}
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <p className="text-sm font-medium text-gray-800">Auto Renew</p>
              <p className="text-xs text-gray-500">
                Automatically Renew each month
              </p>
            </div>
            <button
              onClick={() => setAutoRenew(!autoRenew)}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${autoRenew ? "bg-teal-500" : "bg-gray-300"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${autoRenew ? "translate-x-5" : "translate-x-0"}`}
              />
            </button>
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-2">
              {paymentMethods.map(({ label, icon }) => (
                <button
                  key={label}
                  onClick={() => setPaymentMethod(label)}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                    paymentMethod === label
                      ? "border-teal-500 bg-teal-50 text-teal-600"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Card Fields */}
          {paymentMethod === "Card" && (
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 block mb-1">
                  Card number
                </label>
                <input
                  type="text"
                  placeholder="1234 5649 3216 4622"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  maxLength={19}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-sm text-gray-600 block mb-1">
                    Expiry
                  </label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    maxLength={5}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm text-gray-600 block mb-1">
                    CVV
                  </label>
                  <input
                    type="password"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    maxLength={4}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* UPI Field */}
          {paymentMethod === "UPI" && (
            <div>
              <label className="text-sm text-gray-600 block mb-1">UPI ID</label>
              <input
                type="text"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
            </div>
          )}

          {/* Total */}
          <div className="border-t pt-4 flex flex-col gap-1">
            <div className="flex justify-between text-sm text-gray-500">
              <span>{plan.planName}</span>
              <span>{symbol}{offerPrice}</span>
            </div>
            {selectedAddons.map((id) => {
              const addon = addOns.find((a) => a._id === id);
              const addonPrice =
                addon?.price.find((p) => p.currency === currency)?.value || 0;
              return (
                <div key={id} className="flex justify-between text-sm text-gray-500">
                  <span>{addon?.name}</span>
                  <span>+{symbol}{addonPrice}</span>
                </div>
              );
            })}
            {promoStatus && !promoStatus.error && (
              <div className="flex justify-between text-sm text-teal-600">
                <span>Promo ({promoCode})</span>
                <span>-{symbol}{getDiscount()}</span>
              </div>
            )}
            <div className="flex justify-between items-center mt-1 pt-2 border-t">
              <span className="font-semibold text-gray-800">Total</span>
              <span className="font-bold text-gray-800 text-lg">
                {symbol}{
                  offerPrice +
                    selectedAddons.reduce((sum, id) => {
                      const addon = addOns.find((a) => a._id === id);
                      return (
                        sum +
                        (addon?.price.find((p) => p.currency === currency)
                          ?.value || 0)
                      );
                    }, 0) - getDiscount()
                }
              </span>
            </div>
          </div>

          {/* CTA */}
          <button className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-3 rounded-full transition-colors text-sm">
            Upgrade to {plan.planName} Plan
          </button>

          <button
            onClick={() => navigate("/subscriptions")}
            className="w-full text-center text-sm text-gray-500 hover:text-gray-700"
          >
            Go Back To Plans
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPayment;
