import React, { useEffect, useState } from "react";
import Hero from "@components/shared/Hero";
import UserCard from "@components/User/UserCard";
import axios from "axios";
import { API_PATHS } from "@utils/config";

const AllBuddies = () => {
  const [buddies, setBuddies] = useState([]);
  const [heroData, setHeroData] = useState({
    title: "",
    subtitle: "",
    image: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [heroRes, usersRes] = await Promise.all([
          axios.get(API_PATHS.HERO_CMS.GET_BY_PAGE("DiscoverBuddy")),
          axios.get(API_PATHS.USER.VERIFIED_USER),
        ]);
        setHeroData(heroRes.data.data || {});
        setBuddies(usersRes.data.data || []);
      } catch (error) {
        console.error("Failed to fetch buddies:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="loading loading-spinner loading-xl"></div>
      </div>
    );
  }

  return (
    <>
      <Hero
        title={heroData.title || ""}
        subtitle={heroData.subtitle}
        backgroundImage={heroData.image}
      />

      <div className="bg-base-300 md:py-18 md:px-28 py-8 px-4">
        <h1 className="text-primary text-2xl md:text-3xl font-urbanist font-bold tracking-wider text-center mb-6">
          All Buddies
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 justify-items-center">
          {buddies.length > 0 ? (
            buddies.map((user) => <UserCard users={user} key={user._id} />)
          ) : (
            <p className="col-span-full text-center text-accent py-10">
              No buddies found.
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export default AllBuddies;
