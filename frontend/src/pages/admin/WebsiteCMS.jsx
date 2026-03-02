import React, { useState } from "react";
import { FiUpload } from "react-icons/fi";
import BlogManagement from "../../components/admin/BlogManagement";

const WebsiteCMS = () => {
  const [activeTab, setActiveTab] = useState("hero");
  const [selectedPage, setSelectedPage] = useState("Homepage");
  const [heroTitle, setHeroTitle] = useState("");

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Website CMS Management
          </h1>
          <p className="text-gray-500">
            Manage hero sections, featured destinations, and website content
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("hero")}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "hero"
                ? "bg-accent text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            Hero Sections
          </button>
          <button
            onClick={() => setActiveTab("featured")}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "featured"
                ? "bg-accent text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            Featured Destinations
          </button>
          <button
            onClick={() => setActiveTab("blog")}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "blog"
                ? "bg-accent text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            Blog
          </button>
        </div>

        {/* Page Selector */}
        {activeTab !== "blog" && (
          <div className="mb-6">
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="select select-bordered w-full max-w-xs bg-white"
            >
              <option>Homepage</option>
              <option>About</option>
              <option>Contact</option>
              <option>Blogs</option>
            </select>
          </div>
        )}

        {/* Blog Tab Content */}
        {activeTab === "blog" && <BlogManagement />}

        {/* Hero Banner Image Section */}
        {activeTab === "hero" && (
          <>
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-1">
                Hero Banner Image
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Recommended size: 1440 x 777px
              </p>
              <button className="btn btn-sm bg-teal-600 hover:bg-teal-700 text-white border-none">
                <FiUpload className="mr-2" />
                Upload Image
              </button>
            </div>

            {/* Hero Content Section */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-1">
                Hero Content
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Update the text displayed in the hero section
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hero title
                  </label>
                  <input
                    type="text"
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    className="input input-bordered w-full bg-white"
                    placeholder="Enter hero title"
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WebsiteCMS;
