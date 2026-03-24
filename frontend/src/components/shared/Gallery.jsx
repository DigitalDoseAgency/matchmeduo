import React from "react";
import { MdAddPhotoAlternate, MdClose } from "react-icons/md";

const Gallery = ({ images, onAddImage, onDeleteImage }) => {
  return (
    <div className="max-w-7xl mx-auto mt-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <div className="flex justify-between items-center mb-6">
            <h2 className="card-title text-xl">
              Gallery
              <span className="text-sm font-normal text-gray-400 ml-1">
                ({images.length}/6)
              </span>
            </h2>
            {onAddImage && images.length < 6 && (
              <button
                className="btn btn-sm btn-outline btn-primary"
                onClick={onAddImage}
              >
                <MdAddPhotoAlternate size={18} />
                Add Image
              </button>
            )}
          </div>

          {images.length === 0 ? (
            <div className="border border-bordergray rounded-2xl p-3 w-full text-center">
              <p>Looks like this traveler hasn't shared any memories yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              {images.map((image, index) => (
                <div
                  key={index}
                  className="relative aspect-4/3 rounded-lg overflow-hidden group"
                >
                  <img
                    src={typeof image === "string" ? image : image.src}
                    alt={typeof image === "string" ? "gallery" : image.alt}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  {onDeleteImage && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteImage(
                          typeof image === "string" ? image : image.src,
                        );
                      }}
                      className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-red-500 hover:bg-red-600 text-white"
                    >
                      <MdClose size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Gallery;
