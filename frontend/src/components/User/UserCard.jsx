import React from "react";
import { MdVerified } from "react-icons/md";
import { BiMessageRounded } from "react-icons/bi";
import { AiOutlineHeart } from "react-icons/ai";
import { useNavigate } from "react-router";

const UserCard = ({ user }) => {
  const navigate = useNavigate();
  return (
    <div className="bg-white border border-secondary rounded-2xl shadow-sm w-full max-w-sm mx-auto h-105 flex flex-col overflow-hidden">
      <div className="p-4 shrink-0">
        <img
          src="https://i.pravatar.cc/300?u=john"
          alt="Profile"
          className="w-full h-48 object-cover  rounded-xl"
        />
      </div>

      <div className="px-4 pb-4 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-1 shrink-0">
          <img
            src={user.avatar}
            className="avatar w-8 h-8 rounded-full shrink-0"
          />
          <h3 className="font-bold text-lg text-gray-800 truncate">
            {user.fullname}
          </h3>
          <MdVerified className="text-blue-500 w-5 h-5 shrink-0" />
        </div>

        <p className="text-gray-600 text-sm mb-3 shrink-0">{user.country}</p>

        <p className="text-accent text-sm  mb-4 flex-1">
          {user.bio.slice(0, 50)}...
        </p>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => navigate(`/users/${user._id}`)}
            className="bg-accent text-white px-4 py-2 rounded-lg text-sm font-medium flex-1"
          >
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
