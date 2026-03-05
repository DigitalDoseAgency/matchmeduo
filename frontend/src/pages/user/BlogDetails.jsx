import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { BiSolidUser } from "react-icons/bi";
import axios from "axios";
import { API_PATHS } from "@utils/config";

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBlogDetails = async () => {
    try {
      const response = await axios.get(API_PATHS.BLOG.GET_BLOG_BY_ID(id));
      if (response.status === 200) {
        setBlog(response.data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRelatedBlogs = async () => {
    try {
      const response = await axios.get(API_PATHS.BLOG.GET_ALL_BLOGS);
      if (response.status === 200) {
        setRelatedBlogs(
          response.data.data
            .filter((b) => b.status === "Published" && b._id !== id)
            .slice(0, 6),
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchBlogDetails();
    fetchRelatedBlogs();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 mt-18">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              {blog.title}
            </h1>
            <div className="flex items-center gap-3 text-sm text-gray-600 mb-6">
              <span>{blog.tag}</span>
              <span>|</span>
              <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
            </div>

            {/* Featured Image */}
            <div className="mb-8">
              <img
                src={blog.blogImg}
                alt={blog.title}
                className="w-full h-64 md:h-96 object-cover rounded-lg shadow-lg"
              />
            </div>

            {/* Content */}
            <div className="prose max-w-none">
              <div
                className="text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
            </div>

            {/* You may also like */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                You may also like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedBlogs.slice(0, 2).map((relatedBlog) => (
                  <div
                    key={relatedBlog._id}
                    className="card bg-white shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <figure className="h-48">
                      <img
                        src={relatedBlog.blogImg}
                        alt={relatedBlog.title}
                        className="w-full h-full object-cover"
                      />
                    </figure>
                    <div className="card-body p-4">
                      <h3 className="font-semibold text-gray-800 text-sm">
                        {relatedBlog.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-600">
                        <BiSolidUser />
                        <span>{relatedBlog.author || "Admin"}</span>
                        <span>•</span>
                        <span>
                          {new Date(relatedBlog.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => navigate(`/blog/${relatedBlog._id}`)}
                        className="btn btn-sm btn-outline mt-3"
                      >
                        Read more
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              {/* The Latest Section */}
              <div className="bg-white rounded-lg shadow-lg p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  The Latest
                </h3>
                {relatedBlogs.map((latestBlog) => (
                  <div
                    key={latestBlog._id}
                    className="mb-4 pb-4 border-b border-gray-200 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors p-2 rounded"
                    onClick={() => navigate(`/blog/${latestBlog._id}`)}
                  >
                    <div className="bg-teal-700 text-white p-3 rounded-lg mb-2">
                      <h4 className="text-sm font-semibold">
                        {latestBlog.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <BiSolidUser />
                      <span>{latestBlog.author || "Admin"}</span>
                      <span>•</span>
                      <span>
                        {new Date(latestBlog.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetails;
