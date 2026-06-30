import { useState } from "react";
import { useSearchParams } from "react-router";
import Login from "./Login";
import Signup from "./Signup";
import authbg from "@assets/authbg.png";

const index = () => {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get("ref");
  const [isLogin, setIsLogin] = useState(!ref);
  return (
    <div className="min-h-screen">
      {/* Hero Section with Background Image */}
      <div
        className="h-screen flex flex-col md:flex-row md:items-center md:justify-end md:pr-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${authbg})` }}
      >
        {/* Mobile: Background image at top */}
        <div className="h-1/2 md:flex-1 md:h-auto bg-cover bg-center md:hidden"></div>

        {/* Auth Form */}
        <div className="flex-1 md:w-[50%] md:flex-none flex flex-col card p-8 md:bg-base-300/85 bg-white sm:backdrop-blur-xs shadow-2xl">
          {/* Tab Switcher */}
          <div className="bg-info p-1 rounded-xl flex mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 m-2 py-2 rounded transition-all ${
                isLogin ? "bg-white text-primary " : "text-white"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 m-2 py-2 rounded  transition-all ${
                !isLogin ? "bg-white text-primary " : "text-white"
              }`}
            >
              Sign up
            </button>
          </div>

          {isLogin ? (
            <Login />
          ) : (
            <Signup onSignupSuccess={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
};

export default index;
