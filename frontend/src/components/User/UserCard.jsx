import React from "react";
import { MdVerified } from "react-icons/md";
import { BiMessageRounded } from "react-icons/bi";
import { AiOutlineHeart } from "react-icons/ai";

const UserCard = () => {
  return (
    <div className="bg-white border border-secondary rounded-2xl shadow-sm  w-72 overflow-hidden">
      <div className="p-4">
        <img
          src="https://i.pravatar.cc/300?u=john"
          alt="Profile"
          className="w-full h-48 object-cover border border-[#DADADA] rounded-xl"
        />
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold text-lg text-gray-800">John Doe</h3>
          <MdVerified className="text-blue-500 w-5 h-5" />
        </div>

        <p className="text-gray-600 text-sm mb-3">Singapore</p>

        <p className="text-gray-700 text-sm leading-relaxed mb-4">
          Easy-going traveler who enjoys good company, spontaneous plans, and
          unforgettable adventures.
        </p>

        <div className="flex gap-2">
          <button className="bg-accent text-white px-4 py-2 rounded-lg text-sm font-medium flex-1">
            View profile
          </button>
          <button className="border border-gray-300 p-2 rounded-lg hover:bg-gray-50">
            <BiMessageRounded className="w-5 h-5 text-gray-600" />
          </button>
          <button className="border border-gray-300 p-2 rounded-lg hover:bg-gray-50">
            <AiOutlineHeart className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
