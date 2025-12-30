import { Link, Outlet } from "react-router-dom";
import React from "react";
import Navbar from "./components/User/Navbar";
import Footer from "./components/User/Footer";

const AppClient = () => {
  return (
    <div>
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
};

export default AppClient;
