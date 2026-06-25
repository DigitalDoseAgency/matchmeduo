import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import AppClient from "./AppClient.jsx";
import Dashboard from "@pages/user/Dashboard.jsx";
import AdminDashboard from "@pages/admin/Dashboard";
import AdminAccounts from "@pages/admin/Accounts";
import AppAdmin from "./AppAdmin.jsx";
import "./index.css";
import UserAuth from "@pages/Auth/index";
import DiscoverBuddies from "@pages/user/DiscoverBuddies.jsx";
import Trips from "@pages/user/Trips.jsx";
import Notifications from "@pages/user/Notifications.jsx";
import { Toaster } from "react-hot-toast";
import MyProfile from "@pages/user/MyProfile.jsx";
import NotFound from "@pages/NotFound.jsx";
import ContactUs from "@pages/user/ContactUs.jsx";
import TripForm from "@pages/user/TripForm.jsx";
import MyTrips from "@pages/user/MyTrips.jsx";
import MyBuddies from "@pages/user/MyBuddies.jsx";
import KYCVerification from "@pages/admin/KYCVerification.jsx";
import KYCProfile from "@pages/admin/KYCProfile.jsx";
import UserProfile from "@pages/user/UserProfile.jsx";
import Chat from "@pages/user/Chat.jsx";
import UserDetails from "@pages/admin/UserDetails.jsx";
import AdminLogin from "@pages/Auth/AdminLogin.jsx";
import Settings from "@pages/admin/Settings.jsx";
import ProtectedAdminRoute from "@components/Admin/ProtectedAdminRoute.jsx";
import Community from "@pages/user/Community.jsx";
import AdminCommunity from "@pages/admin/AdminCommunity.jsx";
import CommunityPost from "@pages/admin/CommunityPost.jsx";
import TravelGuide from "@pages/user/TravelGuide.jsx";
import Blogs from "@pages/user/Blogs.jsx";
import WebsiteCMS from "@pages/admin/WebsiteCMS.jsx";
import BlogDetails from "@pages/user/BlogDetails.jsx";
import UserSettings from "@pages/user/UserSettings.jsx";
import Support from "@pages/admin/Support.jsx";
import AdminSubscriptions from "@pages/admin/Subscriptions.jsx";
import UserSubscriptionList from "@pages/admin/UserSubscriptionList.jsx";
import SubscriptionsPlan from "@pages/admin/SubscriptionsPlan.jsx";
import SubscriptionsBilling from "@pages/admin/SubscriptionsBilling.jsx";
import SubscriptionPlanForm from "@pages/admin/SubscriptionPlanForm.jsx";
import Subscriptions from "@pages/user/Subscriptions.jsx";
import SubscriptionPayment from "@pages/user/SubscriptionPayment.jsx";
import AddOns from "@pages/admin/AddOns.jsx";
import Coupons from "@pages/admin/Coupons.jsx";
import CouponsUsageLog from "@pages/admin/CouponsUsageLog.jsx";
import CouponsList from "@pages/admin/CouponsList.jsx";
import CouponsForm from "@pages/admin/CouponsForm.jsx";
import EditRegistration from "@pages/user/EditRegistration.jsx";
import AllBuddies from "@pages/user/AllBuddies.jsx";
import TravelDeals from "@pages/user/TravelDeals.jsx";
import TravelDealDetails from "@pages/user/TravelDealDetails.jsx";
import B2b from "@pages/admin/B2b.jsx";
import ListingForm from "@pages/admin/ListingForm.jsx";

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<AppClient />}>
          <Route path="" element={<Dashboard />} />
          <Route path="/discover" element={<DiscoverBuddies />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/community" element={<Community />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/myprofile" element={<MyProfile />} />
          <Route path="/contactus" element={<ContactUs />} />
          <Route path="/trip/new" element={<TripForm />} />
          <Route path="/myTrips" element={<MyTrips />} />
          <Route path="/myBuddies" element={<MyBuddies />} />
          <Route path="/update-trip/:tripId" element={<TripForm />} />
          <Route path="/mybuddies" element={<MyBuddies />} />
          <Route path="/users/:id" element={<UserProfile />} />
          <Route path="/travelguide" element={<TravelGuide />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/userSetting" element={<UserSettings />} />
          <Route path="/blog/:id" element={<BlogDetails />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/allbuddies" element={<AllBuddies />} />
          <Route path="/traveldeals" element={<TravelDeals />} /> 
          <Route path="/traveldeals/:id" element={<TravelDealDetails />} /> 

          <Route
            path="/subscriptionPayment"
            element={<SubscriptionPayment />}
          />
        </Route>
        <Route path="/chat" element={<Chat />} />
        <Route path="/auth" element={<UserAuth />} />
        <Route path="/edit-registration/:id" element={<EditRegistration />} />
        <Route path="/admin/auth" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AppAdmin />
            </ProtectedAdminRoute>
          }
        >
          <Route path="" element={<AdminDashboard />} />
          <Route path="accounts" element={<AdminAccounts />} />
          <Route path="userdetails/:id" element={<UserDetails />} />
          <Route path="kycverification" element={<KYCVerification />} />
          <Route path="kycprofile/:id" element={<KYCProfile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="community" element={<AdminCommunity />} />
          <Route path="community/post/:id" element={<CommunityPost />} />
          <Route path="websiteCMS" element={<WebsiteCMS />} />
          <Route path="support" element={<Support />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route
            path="usersubscriptionlist"
            element={<UserSubscriptionList />}
          />
          <Route path="subscriptionsplan" element={<SubscriptionsPlan />} />
          <Route
            path="subscriptionsbilling"
            element={<SubscriptionsBilling />}
          />
          <Route
            path="subscriptionplanform"
            element={<SubscriptionPlanForm />}
          />
          <Route path="addons" element={<AddOns />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="coupons/all" element={<CouponsList />} />
          <Route path="couponForm" element={<CouponsForm />} />
          <Route path="coupons/Usagelog" element={<CouponsUsageLog />} />
          <Route path="b2b" element={<B2b />} />
          <Route path="listingForm" element={<ListingForm />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    <Toaster toastOptions={{ className: "", style: { fontSize: "13px" } }} />
  </StrictMode>,
);
