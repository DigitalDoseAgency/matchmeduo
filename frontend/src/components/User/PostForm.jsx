import React, { useState } from "react";
import { FaImage, FaMapMarkerAlt } from "react-icons/fa";
import { MdClose } from "react-icons/md";

const PostForm = ({
  user,
  postData,
  setPostData,
  imagePreview,
  setImagePreview,
  handleImageUpload,
  handlePostSubmit,
  editingPost,
}) => {
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [locationInput, setLocationInput] = useState("");

  const handleLocationConfirm = () => {
    if (locationInput.trim()) {
      setPostData((prev) => ({ ...prev, location: locationInput.trim() }));
      setIsLocationModalOpen(false);
      setLocationInput("");
    }
  };

  return (
    <>
      {isLocationModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <FaMapMarkerAlt className="text-teal-700" />
                Select Location
              </h3>
              <button
                onClick={() => {
                  setIsLocationModalOpen(false);
                  setLocationInput("");
                }}
                className="btn btn-sm btn-circle btn-ghost"
              >
                <MdClose size={20} />
              </button>
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Enter location</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Paris, France"
                className="input input-bordered w-full"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleLocationConfirm()}
              />
            </div>
            <div className="modal-action">
              <button
                onClick={() => {
                  setIsLocationModalOpen(false);
                  setLocationInput("");
                }}
                className="btn btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={handleLocationConfirm}
                className="btn bg-teal-700 text-white hover:bg-teal-800"
                disabled={!locationInput.trim()}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-4 mb-6">
      <div className="flex gap-3">
        <div className="avatar">
          <div className="w-10 h-10 rounded-full bg-teal-700">
            <img src={user.profilephoto} alt="Profile" />
          </div>
        </div>
        <form onSubmit={handlePostSubmit} className="flex-1" encType="multipart/form-data">
          <textarea
            className="textarea textarea-bordered w-full"
            placeholder="Share your journey.......Where have you been ?"
            value={postData.content}
            onChange={(e) => setPostData((prev) => ({ ...prev, content: e.target.value }))}
            rows="2"
          />
          {imagePreview && (
            <div className="relative mt-2">
              <img src={imagePreview} alt="Preview" className="w-full rounded-lg max-h-60 object-cover" />
              <button
                type="button"
                onClick={() => {
                  setPostData((prev) => ({ ...prev, postImg: null }));
                  setImagePreview(null);
                }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
              >
                <MdClose />
              </button>
            </div>
          )}
          {postData.location && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm text-teal-700 flex items-center gap-1">
                <FaMapMarkerAlt /> {postData.location}
              </span>
              <button
                type="button"
                onClick={() => setPostData((prev) => ({ ...prev, location: "" }))}
                className="text-red-500 hover:text-red-700"
              >
                <MdClose size={16} />
              </button>
            </div>
          )}
          <div className="flex justify-between items-center mt-2">
            <div className="flex gap-4">
              <label className="text-teal-700 hover:text-teal-800 cursor-pointer">
                <FaImage size={20} />
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              <button type="button" onClick={() => setIsLocationModalOpen(true)} className="text-teal-700 hover:text-teal-800">
                <FaMapMarkerAlt size={20} />
              </button>
            </div>
            <button type="submit" className="btn btn-sm bg-teal-700 text-white hover:bg-teal-800 border-none">
              {editingPost ? "Update" : "Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
    </>
  );
};

export default PostForm;
