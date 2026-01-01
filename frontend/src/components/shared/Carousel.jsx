import React, { useState } from "react";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { FaStar } from "react-icons/fa";

const Carousel = ({ data = [] }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % data.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + data.length) % data.length);
  };

  if (!data || data.length === 0) {
    return <div>No testimonials to display</div>;
  }

  return (
    <div className="relative max-w-4xl mx-auto">
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {data.map((testimonial) => (
            <div key={testimonial.id} className="w-full flex-shrink-0">
              <div className="bg-white rounded-xl p-8 mx-4 shadow-sm border">
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-lg text-gray-800">
                      {testimonial.name}
                    </h4>
                    <p className="text-gray-600">{testimonial.location}</p>
                    <div className="flex gap-1 mt-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <FaStar
                          key={i}
                          className={`w-4 h-4 ${
                            i < testimonial.rating
                              ? "text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 text-lg leading-relaxed">
                  "{testimonial.text}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center items-center mt-8 gap-4">
        <button
          onClick={prevSlide}
          className="bg-white shadow-lg p-2 rounded-full hover:bg-gray-50"
        >
          <IoChevronBack size={16} className="text-gray-600" />
        </button>
        
        <div className="flex gap-2">
          {data.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                currentSlide === index ? "bg-primary" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
        
        <button
          onClick={nextSlide}
          className="bg-white shadow-lg p-2 rounded-full hover:bg-gray-50"
        >
          <IoChevronForward size={16} className="text-gray-600" />
        </button>
      </div>
    </div>
  );
};

export default Carousel;
