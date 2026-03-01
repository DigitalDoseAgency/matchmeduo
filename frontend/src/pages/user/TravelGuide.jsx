import Hero from "@components/shared/Hero";
import React, { useState } from "react";
import {
  FaMobileAlt,
  FaUsers,
  FaGlobeAmericas,
  FaClipboardList,
} from "react-icons/fa";
import Guidance from "@components/User/Guidance";
import { guidesData } from "@utils/guidesData";

const TravelGuide = () => {
  const [selectedGuide, setSelectedGuide] = useState(null);

  const guides = [
    {
      icon: <FaMobileAlt className="w-16 h-16 text-teal-600" />,
      title: "Getting Started with MatchMeDuo",
      description: "Your first steps, made simple.",
      link: "Read guide →",
      bgColor: "bg-cyan-50",
    },
    {
      icon: <FaUsers className="w-16 h-16 text-amber-500" />,
      title: "Finding Your Perfect Travel Buddy",
      description: "Your trip starts, made simple.",
      link: "Read guide →",
      bgColor: "bg-amber-50",
    },
    {
      icon: <FaGlobeAmericas className="w-16 h-16 text-emerald-500" />,
      title: "Expert Trip Planning & Itineraries",
      description: "Your first steps, made simple.",
      link: "Read guide →",
      bgColor: "bg-emerald-50",
    },
    {
      icon: <FaClipboardList className="w-16 h-16 text-purple-400" />,
      title: "Booking B2B Travel Services via MatchMeDuo",
      description: "Your first steps, made simple.",
      link: "Read guide →",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <>
      <Hero
        title="MatchMeDuo Travel Guide"
        subtitle="Step-by-step guides to travel smarter, safer, and better—whether solo or with duo."
      >
        <div className="p-10"></div>
      </Hero>

      <div className="bg-white rounded-t-3xl">
        {selectedGuide !== null ? (
          <Guidance
            guideData={guidesData[selectedGuide]}
            onBack={() => setSelectedGuide(null)}
          />
        ) : (
          <div className="container mx-auto px-4 py-12 md:py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold font-playfair text-primary mb-4">
                Choose Your Guide
              </h2>
              <p className="text-accent font-semibold max-w-2xl mx-auto">
                Whether you're a first-time traveler or a seasoned explorer, our
                guides help you make the most of your journey.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {guides.map((guide, index) => (
                <div
                  key={index}
                  className="card bg-base-100 shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="card-body items-center text-center p-6">
                    <div className={`${guide.bgColor} p-6 rounded-2xl mb-4`}>
                      {guide.icon}
                    </div>
                    <h3 className="card-title text-lg font-semibold text-gray-800 mb-2">
                      {guide.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {guide.description}
                    </p>
                    <button
                      onClick={() => setSelectedGuide(index)}
                      className="text-teal-600 font-medium hover:text-teal-700"
                    >
                      {guide.link}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-accent rounded-3xl p-8 md:p-12 text-center text-white">
              <h2 className="text-2xl md:text-3xl font-bold font-playfair mb-4">
                Ready to Start Your Journey
              </h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto font-playfair tracking-wide">
                Put these guides into action. Create your profile, start
                exploring travel buddies, and start exploring the world
                together.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="btn btn-lg bg-white text-teal-700 hover:bg-gray-100 border-0">
                  Find Travel Buddy
                </button>
                <button className="btn btn-lg btn-outline border-white text-white hover:bg-white hover:text-teal-700">
                  Plan a Trip
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TravelGuide;
