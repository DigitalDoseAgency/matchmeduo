import React from "react";
import CommunityPost from "@components/shared/CommunityPost";
import { useNavigate } from "react-router";

const PostsGrid = ({ posts, isAuthenticated, user, guestLikedPosts = [], handleLike, handleEdit, handleDelete }) => {
  const navigate = useNavigate();

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start" style={{gridAutoRows: '1fr'}}>
        {posts.map((post, index) => (
          <div key={post._id} className="h-full">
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
              postId={post._id}
            />
          </div>
        ))}
      </div>

    </div>
  );
};

export default PostsGrid;
