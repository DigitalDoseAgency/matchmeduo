import React from "react";
import Hero from "../../components/shared/Hero";
import useUserStore from "@stores/user-store";
import { MdAddCircleOutline } from "react-icons/md";

const Trips = () => {
  const { isAuthenticated } = useUserStore();
  return (
    <>
      <Hero
        title={"Plan Your Trip ✈️"}
        subtitle={
          "Create your perfect journey and find compatible travel companions. Get instant cost estimates and start your adventure."
        }
      >
        <button className="btn shadow-none text-primary mb-20">
          Create Your Trip
        </button>
      </Hero>
      {/* My trips */}
      <div className="bg-base-300 md:py-18 md:px-28 py-18">
        <div className="text-center pb-10">
          <h1 className=" md:text-4xl font-playfair font-bold mb-2 ">
            My Trips
          </h1>
          <p className="text-slate-600">
            Manage your Travel Plans and find your Travel Buddy
          </p>
        </div>
        {isAuthenticated && (
          <button className="btn btn-accent text-white ">
            <MdAddCircleOutline />
            <span>Create New Trip </span>
          </button>
        )}
      </div>
    </>
  );
};

export default Trips;
