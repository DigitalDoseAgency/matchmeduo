import { StrictMode, useEffect } from "react";
import "./utils/authInterceptor.js";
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
import AdminRBACRoute from "@components/Admin/AdminRBACRoute.jsx";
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
import SavedListings from "@pages/user/SavedListings.jsx";
import B2bDashboard from "@pages/user/B2bDashboard.jsx";
import Inquiries from "@pages/user/Inquiries.jsx";
import Rewards from "@pages/user/Rewards.jsx";
import B2b from "@pages/admin/B2b.jsx";
import AdminActivityLogs from "@pages/admin/AdminActivityLogs.jsx";
import ListingForm from "@pages/admin/ListingForm.jsx";
import Leads from "@pages/admin/Leads.jsx";
import Reviews from "@pages/admin/Reviews.jsx";
import PublicProfile from "@pages/user/PublicProfile.jsx";
import ProfileSettings from "@pages/user/ProfileSettings.jsx";
import ActivityFeed from "@pages/user/ActivityFeed.jsx";
import NotificationsCenter from "@pages/user/NotificationsCenter.jsx";
import NotificationPreferences from "@pages/user/NotificationPreferences.jsx";
import ConsumerHealth from "@pages/admin/ConsumerHealth.jsx";
import SubscriptionGuard from "@components/User/SubscriptionGuard.jsx";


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
          <Route path="/trips" element={<Trips />} />
          <Route path="/community" element={<Community />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/myprofile" element={<MyProfile />} />
          <Route path="/contactus" element={<ContactUs />} />
          <Route path="/users/:id" element={<UserProfile />} />
          <Route path="/travelguide" element={<TravelGuide />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/userSetting" element={<UserSettings />} />
          <Route path="/blog/:id" element={<BlogDetails />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/traveldeals" element={<TravelDeals />} /> 
          <Route path="/traveldeals/:id" element={<TravelDealDetails />} />          <Route path="/account/rewards" element={<Rewards />} />
          <Route path="/account/profile" element={<ProfileSettings />} />
          <Route path="/account/notifications" element={<NotificationsCenter />} />
          <Route path="/account/notification-preferences" element={<NotificationPreferences />} />
          <Route path="/profile/:username" element={<PublicProfile />} />
          <Route path="/account/dashboard" element={<Dashboard />} />

          <Route
            path="/subscriptionPayment"
            element={<SubscriptionPayment />}
          />

          <Route path="/discover" element={<DiscoverBuddies />} />

          {/* Premium Gated Routes */}
          <Route element={<SubscriptionGuard />}>
            <Route path="/trip/new" element={<TripForm />} />
            <Route path="/update-trip/:tripId" element={<TripForm />} />
            <Route path="/myTrips" element={<MyTrips />} />
            <Route path="/myBuddies" element={<MyBuddies />} />
            <Route path="/mybuddies" element={<MyBuddies />} />
            <Route path="/allbuddies" element={<AllBuddies />} />
            <Route path="/account/saved-listings" element={<SavedListings />} />
            <Route path="/account/activity" element={<ActivityFeed />} />
            <Route path="/account/b2b" element={<B2bDashboard />} /> 
            <Route path="/account/inquiries" element={<Inquiries />} />
          </Route>
        </Route>
        
        <Route element={<SubscriptionGuard />}>
          <Route path="/chat" element={<Chat />} />
        </Route>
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
          <Route
            path="accounts"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "KYC_manager"]}>
                <AdminAccounts />
              </AdminRBACRoute>
            }
          />
          <Route
            path="userdetails/:id"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "KYC_manager"]}>
                <UserDetails />
              </AdminRBACRoute>
            }
          />
          <Route
            path="kycverification"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "KYC_manager"]}>
                <KYCVerification />
              </AdminRBACRoute>
            }
          />
          <Route
            path="kycprofile/:id"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "KYC_manager"]}>
                <KYCProfile />
              </AdminRBACRoute>
            }
          />
          <Route
            path="settings"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "content_manager"]}>
                <Settings />
              </AdminRBACRoute>
            }
          />
          <Route
            path="community"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <AdminCommunity />
              </AdminRBACRoute>
            }
          />
          <Route
            path="community/post/:id"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <CommunityPost />
              </AdminRBACRoute>
            }
          />
          <Route
            path="websiteCMS"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "content_manager"]}>
                <WebsiteCMS />
              </AdminRBACRoute>
            }
          />
          <Route
            path="support"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <Support />
              </AdminRBACRoute>
            }
          />
          <Route
            path="subscriptions"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <AdminSubscriptions />
              </AdminRBACRoute>
            }
          />
          <Route
            path="usersubscriptionlist"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <UserSubscriptionList />
              </AdminRBACRoute>
            }
          />
          <Route
            path="subscriptionsplan"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <SubscriptionsPlan />
              </AdminRBACRoute>
            }
          />
          <Route
            path="subscriptionsbilling"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <SubscriptionsBilling />
              </AdminRBACRoute>
            }
          />
          <Route
            path="subscriptionplanform"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <SubscriptionPlanForm />
              </AdminRBACRoute>
            }
          />
          <Route
            path="addons"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <AddOns />
              </AdminRBACRoute>
            }
          />
          <Route
            path="coupons"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <Coupons />
              </AdminRBACRoute>
            }
          />
          <Route
            path="coupons/all"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <CouponsList />
              </AdminRBACRoute>
            }
          />
          <Route
            path="couponForm"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <CouponsForm />
              </AdminRBACRoute>
            }
          />
          <Route
            path="coupons/Usagelog"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <CouponsUsageLog />
              </AdminRBACRoute>
            }
          />
          <Route
            path="b2b"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "B2B_manager"]}>
                <B2b />
              </AdminRBACRoute>
            }
          />
          <Route
            path="listingForm"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "B2B_manager"]}>
                <ListingForm />
              </AdminRBACRoute>
            }
          />
          <Route
            path="leads"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "B2B_manager"]}>
                <Leads />
              </AdminRBACRoute>
            }
          />
          <Route
            path="reviews"
            element={
              <AdminRBACRoute roles={["super_admin", "admin", "B2B_manager"]}>
                <Reviews />
              </AdminRBACRoute>
            }
          />
          <Route
            path="consumer-health"
            element={
              <AdminRBACRoute roles={["super_admin", "admin"]}>
                <ConsumerHealth />
              </AdminRBACRoute>
            }
          />
          <Route
            path="activity-logs"
            element={
              <AdminRBACRoute roles={["super_admin"]}>
                <AdminActivityLogs />
              </AdminRBACRoute>
            }
          />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
    <Toaster toastOptions={{ className: "", style: { fontSize: "13px" } }} />
  </StrictMode>,
);
