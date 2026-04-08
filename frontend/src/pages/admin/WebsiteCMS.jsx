import React, { useState, useEffect } from "react";
import { FiUpload } from "react-icons/fi";
import BlogManagement from "@components/Admin/BlogManagement";
import { API_PATHS } from "@utils/config";
import useAdminStore from "@stores/admin-store";
import axios from "axios";
import toast from "react-hot-toast";

const WebsiteCMS = () => {
  const { accessToken } = useAdminStore();
  const [activeTab, setActiveTab] = useState("hero");
  const [selectedPage, setSelectedPage] = useState("Homepage");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroImage, setHeroImage] = useState(null);
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [destinations, setDestinations] = useState(
    Array.from({ length: 3 }, () => ({
      title: "",
      image: null,
      imageFile: null,
    })),
  );

  useEffect(() => {
    if (activeTab !== "featured") return;
    const fetchDestinations = async () => {
      try {
        const res = await axios.get(API_PATHS.FEATURED_DESTINATIONS.GET, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const data = res.data.data || [];
        setDestinations(
          Array.from({ length: 3 }, (_, i) => ({
            _id: data[i]?._id || null,
            title: data[i]?.title || "",
            image: data[i]?.image || null,
            imageFile: null,
          })),
        );
      } catch (e) {
        console.error(e);
      }
    };
    fetchDestinations();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "hero") return;
    const fetchHero = async () => {
      try {
        const res = await axios.get(
          API_PATHS.HERO_CMS.GET_BY_PAGE(selectedPage),
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );

        if (res) {
          setHeroTitle(res.data.data.title || "");
          setHeroSubtitle(res.data.data.subtitle || "");
          setHeroImage(res.data.data.image || null);
        } else {
          setHeroTitle("");
          setHeroSubtitle("");
          setHeroImage(null);
        }
        setHeroImageFile(null);
      } catch (e) {
        console.error(e);
      }
    };
    fetchHero();
  }, [selectedPage, activeTab]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setHeroImageFile(file);
      setHeroImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("pageName", selectedPage);
    formData.append("title", heroTitle);
    formData.append("subtitle", heroSubtitle);
    if (heroImageFile) formData.append("image", heroImageFile);
    try {
      const res = await axios.post(API_PATHS.HERO_CMS.UPSERT, formData, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      toast.success(res.data.message);
      console.log(res);
    } catch (e) {
      console.error(e);
      toast.error("Failed to update hero section");
    }
  };
  const handleAddFeaturedDestinations = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      destinations.forEach((dest, i) => {
        formData.append(`destinations[${i}][title]`, dest.title);
        if (dest._id) formData.append(`destinations[${i}][_id]`, dest._id);
        if (dest.imageFile) formData.append(`image_${i}`, dest.imageFile);
        else
          formData.append(
            `destinations[${i}][existingImage]`,
            dest.image || "",
          );
      });
      const res = await axios.post(
        API_PATHS.FEATURED_DESTINATIONS.UPSERT,
        formData,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          "Content-Type": "multipart/form-data",
        },
      );
      toast.success(res.data.message || "Saved successfully");
    } catch (e) {
      console.error(e);
      toast.error("Failed to save destinations");
    }
  };

  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary font-urbanist mb-2">
            Website CMS Management
          </h1>
          <p className="text-accent ">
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

        {/* Blog Tab Content */}
        {activeTab === "blog" && <BlogManagement />}

        {/* Hero Tab Form */}
        {activeTab === "hero" && (
          <form onSubmit={handleSubmit}>
            {/* Page Selector */}
            <div className="mb-6">
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="select select-bordered w-full max-w-xs bg-white"
              >
                <option value="Homepage">Homepage</option>
                <option value="DiscoverBuddy">Discover Buddy</option>
                <option value="Trips">Trips</option>
                <option value="B2B">B2B</option>
              </select>
            </div>

            {/* Hero Banner Image */}
            <div className="bg-white rounded-lg border border-base-300 p-6 mb-6">
              <h2 className="text-lg font-semibold text-primary font-urbanist mb-1">
                Hero Banner Image
              </h2>
              <p className="text-sm text-info mb-4">
                Recommended size: 1440 x 777px
              </p>
              <label className="btn bg-accent hover:bg-accent-focus text-white border-none cursor-pointer">
                <FiUpload className="mr-2" />
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            </div>

            {/* Hero Content */}
            <div className="bg-white rounded-lg border border-base-300 p-6 mb-6">
              <h2 className="text-lg font-semibold text-primary font-urbanist mb-1">
                Hero Content
              </h2>
              <p className="text-sm text-info mb-4">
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
                    onChange={(e) => setHeroTitle(e.target.value.slice(0, 100))}
                    className="input input-bordered w-full bg-white"
                    placeholder="Enter hero title"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {heroTitle.length}/100 characters
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hero Subtitle
                  </label>
                  <input
                    type="text"
                    value={heroSubtitle}
                    onChange={(e) =>
                      setHeroSubtitle(e.target.value.slice(0, 1000))
                    }
                    className="input input-bordered w-full bg-white"
                    placeholder="Enter hero subtitle"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {heroSubtitle.length}/1000 characters
                  </p>
                </div>
              </div>
            </div>

            {/* Live Preview */}
            <div className="bg-white rounded-lg border border-base-300 p-4 mb-6">
              <p className="font-medium text-primary mb-2">Live preview</p>
              <div
                className="w-full h-80 rounded-lg flex flex-col items-center justify-center bg-gray-400 bg-cover bg-center"
                style={
                  heroImage ? { backgroundImage: `url(${heroImage})` } : {}
                }
              >
                <h2 className="text-white text-2xl font-bold text-center px-4">
                  {heroTitle || "Discover Your Ideal Travel Companion"}
                </h2>
                <p className="text-white text-sm mt-2 text-center px-4">
                  {heroSubtitle ||
                    "Browse verified travelers and find your perfect match"}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setHeroTitle("");
                  setHeroSubtitle("");
                  setHeroImage(null);
                  setHeroImageFile(null);
                }}
                className="btn btn-ghost border border-gray-300 text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn bg-accent hover:bg-accent-focus text-white border-none"
              >
                Save & publish
              </button>
            </div>
          </form>
        )}

        {/* Featured Destinations Tab */}
        {activeTab === "featured" && (
          <div className="bg-white rounded-lg border border-base-300 p-6">
            <h2 className="text-xl font-bold text-primary font-urbanist mb-1">
              Featured Destinations
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Manage the featured destinations displayed on the homepage
              (Maximum 6 destinations)
            </p>
            <div className="space-y-6">
              {destinations.map((dest, i) => (
                <div key={i} className="border border-base-300 rounded-lg p-4">
                  <h3 className="text-base font-semibold text-primary font-urbanist mb-4">
                    Destination {i + 1}
                  </h3>
                  {/* Image */}
                  <div className="border border-base-300 rounded-lg p-4 mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Destination Image
                    </p>
                    <label className="flex items-center gap-2 w-full border border-base-300 rounded-lg px-4 py-2 cursor-pointer hover:bg-gray-50">
                      <FiUpload className="text-primary" />
                      <span className="text-primary text-sm">
                        {dest.image
                          ? dest.imageFile?.name || "Image selected"
                          : "Upload Image"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          setDestinations((prev) =>
                            prev.map((d, idx) =>
                              idx === i
                                ? {
                                    ...d,
                                    image: URL.createObjectURL(file),
                                    imageFile: file,
                                  }
                                : d,
                            ),
                          );
                        }}
                      />
                    </label>
                    <p className="text-xs text-gray-400 mt-1">
                      Recommended size : 400 x 480 px
                    </p>
                  </div>
                  {/* Title */}
                  <div className="border border-base-300 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Destination Title
                    </p>
                    <input
                      type="text"
                      value={dest.title}
                      onChange={(e) => {
                        const val = e.target.value.slice(0, 100);
                        setDestinations((prev) =>
                          prev.map((d, idx) =>
                            idx === i ? { ...d, title: val } : d,
                          ),
                        );
                      }}
                      className="input input-bordered w-full bg-white"
                      placeholder="Enter destination title"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      {dest.title.length}/100 characters
                    </p>
                  </div>
                  {/* Remove button for extra destinations */}
                  {i >= 3 && (
                    <div className="flex justify-end mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setDestinations((prev) =>
                            prev.filter((_, idx) => idx !== i),
                          )
                        }
                        className="btn btn-sm btn-ghost border border-red-300 text-red-500 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {/* Add Destination Button */}
            {destinations.length < 6 && (
              <button
                type="button"
                onClick={() =>
                  setDestinations((prev) => [
                    ...prev,
                    { _id: null, title: "", image: null, imageFile: null },
                  ])
                }
                className="mt-4 w-full border-2 border-dashed border-accent text-accent rounded-lg py-3 text-sm font-medium hover:bg-accent/5 transition-colors"
              >
                + Add Destination
              </button>
            )}
            {/* Live Preview */}
            <div className="border border-base-300 rounded-lg p-4 mt-6">
              <p className="font-medium text-primary mb-4">Live preview</p>
              <div className="grid grid-cols-3 gap-4">
                {destinations.map((dest, i) => (
                  <div
                    key={i}
                    className="relative h-64 rounded-lg bg-gray-400 bg-cover bg-center flex items-end"
                    style={
                      dest.image
                        ? { backgroundImage: `url(${dest.image})` }
                        : {}
                    }
                  >
                    <p className="text-white font-medium px-4 pb-4 text-sm">
                      {dest.title || ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() =>
                  setDestinations(
                    Array.from({ length: 6 }, () => ({
                      title: "",
                      image: null,
                      imageFile: null,
                    })),
                  )
                }
                className="btn btn-ghost border border-gray-300 text-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleAddFeaturedDestinations}
                className="btn bg-accent hover:bg-accent-focus text-white border-none"
              >
                Save & publish
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsiteCMS;
