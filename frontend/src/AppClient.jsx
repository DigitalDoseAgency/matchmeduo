import { Link, Outlet } from "react-router";
import Navbar from "./components/User/Navbar";
import Footer from "./components/User/Footer";

const AppClient = () => {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
};

export default AppClient;
