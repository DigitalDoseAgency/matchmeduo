import React from "react";

const Gallery = ({ images }) => {
  return (
    <div className="max-w-7xl mx-auto mt-6">
      <div className="card bg-white shadow-lg">
        <div className="card-body">
          <h2 className="card-title text-xl mb-6">Gallery</h2>
          {images.length === 0 ? (
            <div className="border border-bordergray rounded-2xl p-3 w-full text-center">
              <p>Looks like this traveler hasn’t shared any memories yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {images.map((image, index) => (
                <div
                  key={index}
                  className="aspect-4/3 rounded-lg overflow-hidden"
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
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
