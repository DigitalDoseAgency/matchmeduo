import React from "react";
import CommunityPost from "@components/shared/CommunityPost";
import { useNavigate } from "react-router";

const PostsGrid = ({ posts, isAuthenticated, user, guestLikedPosts = [], handleLike, handleEdit, handleDelete }) => {
  const navigate = useNavigate();

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((post, index) => (
          <div
            key={post._id}
            className={!isAuthenticated && index >= 2 ? "blur-sm" : ""}
          >
            <CommunityPost
              user={{
                name: `${post.author.firstname} ${post.author.lastname}`,
                avatar: post.author.profilephoto,
                location: post.location,
              }}
              content={post.content}
              image={post.postImg}
              likes={(post.likes?.length || 0) + (post.guestLikes || 0)}
              isFollowing={Boolean(
                isAuthenticated && user?.following?.includes(post.author._id),
              )}
              isFollow={
                Boolean(
                  isAuthenticated &&
                  !user?.following?.includes(post.author._id),
                ) && post.author._id !== user?._id
              }
              isLiked={
                isAuthenticated
                  ? post.likes?.includes(user._id)
                  : guestLikedPosts.includes(post._id)
              }
              onLike={() => handleLike(post._id)}
              isOwner={isAuthenticated && post.author._id === user._id}
              onEdit={() => handleEdit(post)}
              onDelete={() => handleDelete(post._id)}
            />
          </div>
        ))}
      </div>

      {!isAuthenticated && posts.length > 2 && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ top: "50%" }}
        >
          <div className="relative z-10 bg-white rounded-lg shadow-xl p-8 text-center max-w-md">
            <h3 className="text-2xl font-bold text-teal-700 mb-3">
              Join Our Community
            </h3>
            <p className="text-gray-600 mb-6">
              Login to see more posts and connect with travelers
            </p>
            <button
              onClick={() => navigate("/auth")}
              className="btn bg-teal-700 text-white hover:bg-teal-800 border-none px-8"
            >
              Login Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostsGrid;
