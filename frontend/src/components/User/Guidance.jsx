import React from "react";
import { FaArrowLeft } from "react-icons/fa";

const Guidance = ({ guideData, onBack }) => {
  return (
    <div className="mx-auto  p-18">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-8 font-medium"
      >
        <FaArrowLeft /> Back to Guides
      </button>

      <h2 className="text-2xl md:text-3xl font-bold text-primary font-playfair text-center mb-12">
        {guideData.title}
      </h2>

      {guideData.steps.map((step, index) => (
        <div
          key={index}
          className="bg-base-300/20 border border-secondary rounded-3xl p-8 md:p-10 mb-16 relative pt-16"
        >
          <div
            className={`absolute -top-6 ${
              index % 2 === 0 ? "left-12" : "right-12"
            } bg-accent text-white px-12 py-3 rounded-3xl text-2xl md:text-3xl`}
          >
            Step-{index + 1}
          </div>

          <div
            className={`flex flex-col ${
              index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            } items-center gap-8`}
          >
            <div
              className={`shrink-0 ${
                index % 2 === 0
                  ? "border-r border-r-info"
                  : "border-l border-l-info"
              }`}
            >
              <img
                src={step.image}
                alt={step.title}
                className="w-48 md:w-64 h-auto object-contain m-5"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl md:text-3xl font-bold text-primary mb-4">
                {step.title}
              </h3>
              <p className="text-accent leading-relaxed text-sm md:text-base">
                {step.description}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Guidance;
