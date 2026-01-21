import React from "react";

const CommunityPost = ({ user, content, image, likes, isFollowing }) => {
  return (
    <div className="card bg-base-100 shadow-lg border border-base-200 w-full max-w-2xl mx-auto">
      <div className="card-body p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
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
                {user.verified && (
                  <svg
                    className="w-4 h-4 text-blue-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
              <p className="text-xs sm:text-sm text-base-content/60 flex items-center gap-1">
                <svg
                  className="w-3 h-3"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clipRule="evenodd"
                  />
                </svg>
                {user.location}
              </p>
            </div>
          </div>
          <button
            className={`btn btn-sm ${isFollowing ? "btn-outline" : "btn-primary"} rounded-full px-4`}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        </div>

        {/* Content */}
        <p className="text-sm sm:text-base text-base-content mb-4 leading-relaxed">
          {content}
        </p>

        {/* Image */}
        {image && (
          <div className="rounded-xl overflow-hidden mb-4">
            <img
              src={image}
              alt="Post content"
              className="w-full h-48 sm:h-64 md:h-80 object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-2">
          <button className="flex items-center gap-2 text-base-content/60 hover:text-red-500 transition-colors">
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span className="text-sm font-medium">
              {likes > 999 ? `${(likes / 1000).toFixed(1)}k` : likes}
            </span>
          </button>

          <button className="flex items-center gap-2 text-base-content/60 hover:text-blue-500 transition-colors">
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
        </div>
      </div>
    </div>
  );
};

export default CommunityPost;

//   user = {
//     name: "John Doe",
//     avatar: "https://via.placeholder.com/40",
//     location: "Tokyo, Japan",
//     verified: true
//   },
//   content = "Sunrise at 3000m elevation hits different ⛰️ The hike was challenging but absolutely worth it. Met amazing fellow travelers along the way!",
//   image = "https://via.placeholder.com/600x400",
//   likes = 1200,
//   isFollowing = false
