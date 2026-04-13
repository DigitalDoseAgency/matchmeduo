import React from "react";
import { MdLocationPin } from "react-icons/md";
import toast from "react-hot-toast";

const CommunityPost = ({
  user,
  content,
  image,
  likes,
  isFollowing,
  isFollow,
  onLike,
  isLiked,
  isOwner,
  onEdit,
  onDelete,
  postId,
}) => {
  const handleShare = () => {
    const url = `${window.location.origin}/community?post=${postId}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        toast.success("Link copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy link");
      });
  };
  return (
    <div className="card bg-base-100 shadow-lg border border-base-200 w-full max-w-2xl mx-auto h-full">
      <div className="card-body p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="avatar">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="rounded-full"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <h3 className="font-semibold text-sm sm:text-base">
                  {user.name}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-base-content/60 flex items-center gap-1">
                <MdLocationPin />
                {user.location}
              </p>
            </div>
          </div>
          {isFollowing && (
            <button className={`btn btn-sm btn-outline rounded-full px-4`}>
              Following
            </button>
          )}
          {isFollow && (
            <button className={`btn btn-sm btn-primary rounded-full px-4`}>
              Follow
            </button>
          )}
        </div>

        {/* Content */}
        <p className="text-sm sm:text-base">{content}</p>

        {/* Image */}
        {image && (
          <div className="rounded-xl overflow-hidden mb-4 bg-gray-100 flex justify-center w-full max-h-150">
            <img
              src={image}
              alt="Post content"
              className="max-w-full max-h-150 object-contain hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-2">
          <button
            onClick={onLike}
            className={`flex items-center gap-2 transition-colors ${
              isLiked
                ? "text-red-500"
                : "text-base-content/60 hover:text-red-500"
            }`}
          >
            <svg
              className="w-5 h-5"
              fill={isLiked ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span className="text-sm font-medium">
              {likes > 999 ? `${(likes / 1000).toFixed(1)}k` : likes}
            </span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 text-base-content/60 hover:text-blue-500 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
              />
            </svg>
            <span className="text-sm font-medium">Share</span>
          </button>

          {isOwner && (
            <div className="flex gap-2 ml-auto">
              <button
                onClick={onEdit}
                className="btn btn-sm btn-outline btn-primary"
              >
                Edit
              </button>
              <button
                onClick={onDelete}
                className="btn btn-sm btn-outline btn-error"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommunityPost;
