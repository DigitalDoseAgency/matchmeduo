import React from "react";
import { Link, Outlet } from "react-router";

const AppAdmin = () => {
  return (
    <div>
      <Link to="/">Go To Client</Link>
      <Outlet />
    </div>
  );
};

export default AppAdmin;
