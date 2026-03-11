import React, { useState } from "react";
import {
  FiUser,
  FiArrowRight,
} from "react-icons/fi";
import TicketForm from "@components/User/TicketForm";
import MyTickets from "@components/User/MyTickets";

const HelpSetting = () => {
  const [activeView, setActiveView] = useState("home");

  const cards = [
    {
      title: "Raise a Ticket",
      description: "Report a issue or ask for help",
      link: "/raise-ticket",
      onClick: () => setActiveView("raise"),
    },
    {
      title: "My Tickets",
      description: "Track status of your raised tickets",
      link: "/my-tickets",
      onClick: () => setActiveView("tickets"),
    },
    {
      title: "FAQs / Help Articles",
      description: "Common issues and quick fixes",
      link: "/faqs",
    },
  ];



  if (activeView === "raise") {
    return (
      <TicketForm
        onBack={() => setActiveView("home")}
        onSuccess={() => setActiveView("tickets")}
      />
    );
  }

  if (activeView === "tickets") {
    return <MyTickets onBack={() => setActiveView("home")} />;
  }

  return (
    <div className="flex-1 space-y-6">
      <div className="max-w-7xl mx-auto">
        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {cards.map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                  <FiUser className="w-5 h-5 text-teal-600" />
                </div>
                <button
                  onClick={card.onClick}
                  className="text-teal-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all"
                >
                  Open
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-gray-900 font-semibold text-lg mb-2">
                {card.title}
              </h3>
              <p className="text-gray-600 text-sm">{card.description}</p>
            </div>
          ))}
        </div>

        {/* Immediate Help Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <FiUser className="w-5 h-5 text-teal-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-gray-900 font-semibold text-lg mb-2">
                Need Immediate Help?
              </h3>
              <p className="text-gray-700 text-sm mb-2">
                Our support team is available 24/7 to help you with any issues.
                Premium users can also request a phone callback for urgent
                matters.
              </p>
              <p className="text-teal-600 text-xs">
                Average response time: 2 hours | 5 open tickets limit
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSetting;
