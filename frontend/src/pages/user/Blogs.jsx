import Hero from "@components/shared/Hero";
import React, { useState, useEffect } from "react";
import { FaArrowRight } from "react-icons/fa";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";
import { useNavigate } from "react-router";

const Blogs = () => {
  const [blogData, setBlogData] = useState([]);
  const { accessToken } = useAdminStore();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(API_PATHS.BLOG.GET_ALL_BLOGS);
        if (response.status === 200) {
          setBlogData(
            response.data.data.filter((blog) => blog.status === "Published"),
          );
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchBlogs();
  }, [accessToken]);

  return (
    <>
      <Hero title="Blogs" />
      <div className="bg-linear-to-b from-blue-50 to-blue-100 min-h-screen py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogData.map((blog) => (
              <div
                key={blog._id}
                className="card bg-base-100 shadow-lg hover:shadow-2xl transition-shadow duration-300"
              >
                <figure className="h-48 overflow-hidden">
                  <img
                    src={blog.blogImg}
                    alt={blog.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </figure>
                <div className="card-body p-5">
                  <h2 className="card-title text-base font-semibold text-gray-800 leading-tight">
                    {blog.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="badge badge-outline text-xs">
                      {blog.tag}
                    </span>
                    <span className="text-xs text-gray-400">
                      • {new Date(blog.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="card-actions justify-end mt-3">
                    <button
                      onClick={() => navigate(`/blog/${blog._id}`)}
                      className="btn btn-link btn-sm text-gray-700 no-underline hover:text-primary p-0"
                    >
                      Read article
                      <FaArrowRight className="ml-1 text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <button className="btn btn-outline btn-primary px-8">
              Load More
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Blogs;
