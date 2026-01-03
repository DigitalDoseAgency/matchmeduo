import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppClient from "./AppClient.jsx";
import Dashboard from "./pages/user/Dashboard.jsx";
import AdminDashboard from "./pages/admin/Dashboard";
import AppAdmin from "./AppAdmin.jsx";
import "./index.css";
import UserAuth from "./pages/Auth/index";
import DiscoverBuddies from "./pages/user/DiscoverBuddies.jsx";
import Trips from "./pages/user/Trips.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppClient />}>
          <Route path="" element={<Dashboard />} />
          <Route path="/discover" element={<DiscoverBuddies />} />
          <Route path="/trips" element={<Trips />} />
        </Route>
        <Route path="/auth" element={<UserAuth />} />
        <Route path="/admin" element={<AppAdmin />}>
          <Route path="" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
