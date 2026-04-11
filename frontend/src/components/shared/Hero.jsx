import React from "react";
import landingherobg from "../../assets/landingPage.png";

const Hero = ({ title, subtitle, backgroundImage, children }) => {
  return (
    <div
      className="w-full bg-cover bg-center bg-no-repeat "
      style={{
        backgroundImage: `url(${backgroundImage || landingherobg})`,
      }}
    >
      <div className="flex flex-col items-center justify-center text-center text-white px-4 bg-primary/70">
        <h1 className="text-4xl font-playfair font-bold mb-6  pt-40">
          {title}
        </h1>
        {subtitle && (
          <p className="max-w-xl md:px-10 text-lg text-gray-200 mb-10 line-clamp-3 leading-relaxed font-playfair">
            {subtitle}
          </p>
        )}

        <div>{children}</div>
      </div>
    </div>
  );
};

export default Hero;
