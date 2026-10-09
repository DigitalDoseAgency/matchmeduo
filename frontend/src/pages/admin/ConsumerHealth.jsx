import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";
import toast from "react-hot-toast";
import { 
  FaUsers, 
  FaSync, 
  FaAward, 
  FaChevronRight, 
  FaBell, 
  FaPlayCircle, 
  FaShieldAlt, 
  FaExclamationTriangle, 
  FaCheckCircle, 
  FaInfoCircle,
  FaChartLine,
  FaPercent,
  FaStar,
  FaShareAlt,
  FaComment,
  FaHourglassHalf
} from "react-icons/fa";

const ConsumerHealth = () => {
  const { accessToken } = useAdminStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);
  
  // Validator state
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [activeTab, setActiveTab] = useState("analytics"); // "analytics" or "validator"

  const fetchHealthData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const response = await axios.get(API_PATHS.CONSUMER_HEALTH.GET_DATA, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching consumer health metrics:", error);
      toast.error("Failed to load consumer health metrics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRunValidator = async () => {
    setValidating(true);
    try {
      const response = await axios.get(API_PATHS.CONSUMER_HEALTH.VALIDATE, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (response.data.success) {
        setValidationResult(response.data);
        toast.success("Launch validation checks completed");
      }
    } catch (error) {
      console.error("Error executing validation:", error);
      toast.error("Validation execution failed");
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    fetchHealthData();
  }, [accessToken]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-slate-50 p-6">
        <div className="loading loading-spinner loading-xl text-[#236b72]"></div>
      </div>
    );
  }

  // Calculate Product Stickiness
  const stickiness = data && data.mau > 0 ? ((data.dau / data.mau) * 100).toFixed(1) : 0;

  // Cohort Heatmap style helper
  const getCohortColor = (value) => {
    if (value === null || value === undefined) return "bg-slate-100 text-slate-400";
    if (value >= 80) return "bg-emerald-600 text-white font-semibold";
    if (value >= 60) return "bg-emerald-500 text-white font-medium";
    if (value >= 40) return "bg-[#236b72] text-white font-medium";
    if (value >= 25) return "bg-[#236b72]/70 text-white";
    if (value >= 10) return "bg-[#236b72]/40 text-slate-800";
    return "bg-[#236b72]/15 text-slate-800";
  };

  return (
    <div className="bg-slate-50 min-h-screen p-6 text-left">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-playfair text-slate-800 flex items-center gap-3">
            <FaChartLine className="text-[#236b72]" /> Consumer Engagement & Health
          </h1>
          <p className="text-slate-500 text-sm">
            Monitor daily stickiness, re-engagement reminder conversions, retention cohorts, and pre-launch telemetry.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="tabs tabs-boxed bg-slate-200/60 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab("analytics")} 
              className={`tab tab-sm rounded-lg font-semibold cursor-pointer ${activeTab === "analytics" ? "tab-active bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}
            >
              Analytics Dashboard
            </button>
            <button 
              onClick={() => { setActiveTab("validator"); if(!validationResult) handleRunValidator(); }} 
              className={`tab tab-sm rounded-lg font-semibold cursor-pointer ${activeTab === "validator" ? "tab-active bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}
            >
              Launch Readiness Validator
            </button>
          </div>
          <button
            onClick={() => fetchHealthData(true)}
            disabled={refreshing}
            className={`btn btn-ghost btn-circle text-[#236b72] ${refreshing ? "animate-spin" : ""}`}
            title="Refresh statistics"
          >
            <FaSync />
          </button>
        </div>
      </div>

      {activeTab === "analytics" && data && (
        <div className="space-y-8">
          {/* Main Key Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* DAU */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-1">Daily Active Users</span>
                <span className="text-3xl font-bold text-slate-800">{data.dau}</span>
                <span className="text-slate-400 text-xs block mt-1">Telemetry active in last 24h</span>
              </div>
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                <FaUsers className="text-lg" />
              </div>
            </div>

            {/* WAU */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-1">Weekly Active Users</span>
                <span className="text-3xl font-bold text-slate-800">{data.wau}</span>
                <span className="text-slate-400 text-xs block mt-1">Telemetry active in last 7 days</span>
              </div>
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center">
                <FaUsers className="text-lg" />
              </div>
            </div>

            {/* Product Stickiness (DAU/MAU) */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-1">Product Stickiness</span>
                <span className="text-3xl font-bold text-slate-800">{stickiness}%</span>
                <span className="text-slate-400 text-xs block mt-1">DAU / MAU ratio (target &gt; 20%)</span>
              </div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                <FaPercent className="text-lg" />
              </div>
            </div>

            {/* Returning Users */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-1">Returning Cohort</span>
                <span className="text-3xl font-bold text-slate-800">{data.returningUsers}</span>
                <span className="text-slate-400 text-xs block mt-1">Registered &gt; 30d, active in last 30d</span>
              </div>
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                <FaSync className="text-lg" />
              </div>
            </div>
          </div>

          {/* Engagement Segments & Retention Heatmap */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cohort Heatmap */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-2 font-playfair">Cohort Retention Heatmap</h2>
              <p className="text-slate-500 text-xs mb-6">Tracks user engagement longevity grouped by signup month.</p>
              
              <div className="overflow-x-auto">
                <table className="table table-compact w-full text-center">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="rounded-l-xl text-left">Cohort Month</th>
                      <th>Size</th>
                      <th>Month 0</th>
                      <th>Month 1</th>
                      <th>Month 2</th>
                      <th className="rounded-r-xl">Month 3</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.cohorts.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="font-semibold text-slate-800 text-left py-4">{c.cohort}</td>
                        <td className="text-slate-600 font-medium">{c.size} users</td>
                        {c.retention.map((val, mIdx) => (
                          <td key={mIdx} className="p-1">
                            <div className={`py-3 rounded-lg text-xs font-semibold ${getCohortColor(val)}`}>
                              {val !== null ? `${val}%` : "-"}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Engagement Segment */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
              <h2 className="text-lg font-bold text-slate-800 mb-2 font-playfair">User Lifecycle Segments</h2>
              <p className="text-slate-500 text-xs mb-6">User categorization based on their calculated engagement scores (average: {data.avgEngagementScore}/100).</p>
              
              <div className="space-y-4 flex-1 justify-center flex flex-col">
                {Object.keys(data.segments).map(seg => {
                  const count = data.segments[seg];
                  const percentage = data.totalUsers > 0 ? ((count / data.totalUsers) * 100).toFixed(0) : 0;
                  let color = "bg-slate-200";
                  if (seg === "Ambassador") color = "bg-emerald-500";
                  else if (seg === "Power User") color = "bg-indigo-500";
                  else if (seg === "Active User") color = "bg-teal-500";
                  else if (seg === "Explorer") color = "bg-blue-500";
                  else if (seg === "Dormant") color = "bg-slate-400";
                  
                  return (
                    <div key={seg} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-700">{seg}</span>
                        <span className="text-slate-500">{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className={`h-full ${color}`} style={{ width: `${percentage}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notification Telemetry & 30-Day Growth Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Notification Performance */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-lg font-bold text-slate-800 mb-1 font-playfair">Re-Engagement Telemetry</h2>
              <p className="text-slate-500 text-xs">Analytics measuring the open rate and conversion of re-engagement alerts.</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl text-center">
                  <span className="text-slate-400 text-xs font-semibold block mb-1">Open Rate</span>
                  <span className="text-3xl font-bold text-[#236b72]">{data.notificationOpenRate}%</span>
                  <span className="text-[10px] text-slate-400 block mt-1">Read / Delivered</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl text-center">
                  <span className="text-slate-400 text-xs font-semibold block mb-1">Reminder Conversion</span>
                  <span className="text-3xl font-bold text-[#236b72]">{data.reminderConversionRate}%</span>
                  <span className="text-[10px] text-slate-400 block mt-1">Leads after reminders</span>
                </div>
              </div>

              <div className="text-xs text-slate-500 border-t border-slate-100 pt-4 flex gap-2">
                <FaInfoCircle className="text-[#236b72] shrink-0 mt-0.5" />
                <span>Conversion registers if a user submits an inquiry lead for a listing within 30 days of receiving a recently viewed or saved listing reminder.</span>
              </div>
            </div>

            {/* Growth Rates Tracker */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-2 font-playfair">30-Day Growth Telemetry</h2>
              <p className="text-slate-500 text-xs mb-6">Metrics comparison of consumer activity from the last 30 days against the previous 30 days.</p>
              
              <div className="overflow-x-auto">
                <table className="table table-compact w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600">
                      <th className="rounded-l-xl">Consumer Metric</th>
                      <th>Previous 30 Days</th>
                      <th>Last 30 Days</th>
                      <th className="rounded-r-xl text-right">Trend / Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Referrals */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="font-semibold text-slate-800 py-3.5 flex items-center gap-2">
                        <FaUserFriends className="text-slate-400" /> Referrals Joined
                      </td>
                      <td className="text-slate-500 font-medium">{data.growth.referrals.previous}</td>
                      <td className="text-slate-800 font-bold">{data.growth.referrals.current}</td>
                      <td className="text-right">
                        <span className={`badge border-none py-1.5 px-2.5 font-bold rounded-lg ${data.growth.referrals.change >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                          {data.growth.referrals.change >= 0 ? "+" : ""}{data.growth.referrals.change}%
                        </span>
                      </td>
                    </tr>
                    {/* Reviews */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="font-semibold text-slate-800 py-3.5 flex items-center gap-2">
                        <FaStar className="text-slate-400" /> Reviews Approved
                      </td>
                      <td className="text-slate-500 font-medium">{data.growth.reviews.previous}</td>
                      <td className="text-slate-800 font-bold">{data.growth.reviews.current}</td>
                      <td className="text-right">
                        <span className={`badge border-none py-1.5 px-2.5 font-bold rounded-lg ${data.growth.reviews.change >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                          {data.growth.reviews.change >= 0 ? "+" : ""}{data.growth.reviews.change}%
                        </span>
                      </td>
                    </tr>
                    {/* Leads */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="font-semibold text-slate-800 py-3.5 flex items-center gap-2">
                        <FaHourglassHalf className="text-slate-400" /> Inquiries / Leads
                      </td>
                      <td className="text-slate-500 font-medium">{data.growth.inquiries.previous}</td>
                      <td className="text-slate-800 font-bold">{data.growth.inquiries.current}</td>
                      <td className="text-right">
                        <span className={`badge border-none py-1.5 px-2.5 font-bold rounded-lg ${data.growth.inquiries.change >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                          {data.growth.inquiries.change >= 0 ? "+" : ""}{data.growth.inquiries.change}%
                        </span>
                      </td>
                    </tr>
                    {/* Community */}
                    <tr className="hover:bg-slate-50/50">
                      <td className="font-semibold text-slate-800 py-3.5 flex items-center gap-2">
                        <FaUsers className="text-slate-400" /> Community Posts
                      </td>
                      <td className="text-slate-500 font-medium">{data.growth.community.previous}</td>
                      <td className="text-slate-800 font-bold">{data.growth.community.current}</td>
                      <td className="text-right">
                        <span className={`badge border-none py-1.5 px-2.5 font-bold rounded-lg ${data.growth.community.change >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                          {data.growth.community.change >= 0 ? "+" : ""}{data.growth.community.change}%
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "validator" && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-1 font-playfair">Launch Readiness Validator</h2>
              <p className="text-slate-500 text-xs">
                Executes checks across search, personalization, review loops, leads, referral campaigns, gamification, and responsive components.
              </p>
            </div>
            <button
              onClick={handleRunValidator}
              disabled={validating}
              className={`btn bg-[#236b72] hover:bg-[#1a5359] text-white border-none rounded-xl px-8 font-semibold cursor-pointer ${validating ? "loading" : ""}`}
            >
              {validating ? "Running Launch Audits..." : "Execute Launch Validator"}
            </button>
          </div>

          {validationResult ? (
            <div className="space-y-6">
              {/* Overall status card */}
              <div className={`p-6 rounded-3xl flex items-center justify-between border ${
                validationResult.status === "Consumer Ready"
                  ? "bg-emerald-50/40 border-emerald-200 text-emerald-800"
                  : "bg-amber-50/40 border-amber-200 text-amber-800"
              }`}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    validationResult.status === "Consumer Ready" ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                  }`}>
                    <FaShieldAlt className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold uppercase tracking-wider">{validationResult.status}</h3>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {validationResult.status === "Consumer Ready"
                        ? "Congratulations! The marketplace matches all production readiness parameters."
                        : "Attention required: Minor issues found in secondary services that should be resolved before launch."
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Findings List */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider px-2">Detailed Audit Findings</h3>
                
                {validationResult.findings.map((f, idx) => {
                  let alertClass = "border-slate-100 bg-slate-50 text-slate-800";
                  let Icon = FaInfoCircle;

                  if (f.severity === "critical") {
                    alertClass = "border-red-100 bg-red-50/30 text-red-800 border-l-4 border-l-red-500";
                    Icon = FaExclamationTriangle;
                  } else if (f.severity === "warning") {
                    alertClass = "border-amber-100 bg-amber-50/30 text-amber-800 border-l-4 border-l-amber-500";
                    Icon = FaExclamationTriangle;
                  } else if (f.severity === "success") {
                    alertClass = "border-emerald-100 bg-emerald-50/30 text-emerald-800 border-l-4 border-l-emerald-500";
                    Icon = FaCheckCircle;
                  }

                  return (
                    <div key={idx} className={`p-4 rounded-2xl border flex items-start gap-3.5 transition-all text-sm ${alertClass}`}>
                      <Icon className="shrink-0 mt-0.5 text-base" />
                      <div className="flex-1">
                        <span className="font-bold block text-xs uppercase tracking-wider mb-0.5">{f.category}</span>
                        <p>{f.message}</p>
                      </div>
                      <span className={`badge border-none text-[10px] font-bold uppercase py-1 px-2 rounded-md ${
                        f.severity === "critical" ? "bg-red-100 text-red-600" :
                        f.severity === "warning" ? "bg-amber-100 text-amber-600" :
                        f.severity === "success" ? "bg-emerald-100 text-emerald-600" :
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {f.severity}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col items-center">
              <FaPlayCircle className="text-slate-300 text-5xl mb-4" />
              <h3 className="text-slate-600 font-semibold text-lg">Audit Pending execution</h3>
              <p className="text-slate-400 text-sm max-w-xs mt-1">
                Click the execution button to run real-time checks across the consumer platform databases.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ConsumerHealth;
