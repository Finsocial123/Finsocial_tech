import React from "react";

const WorldClassWebsiteComponent = () => {
  return (
    <div className="relative flex flex-col lg:my-10 my-0 justify-center space-y-8 items-center min-h-screen w-screen max-w-7xl mx-auto">
      <div className="space-y-4 text-center">
        <h1 className="text-2xl md:text-7xl font-bold text-white leading-tight">World class Website</h1>
        <p className="text-md lg:text-xl ">
          Transform raw data into strategic advantage. Your ultimate guide to
          what's next in global trading.
        </p>
      </div>
      <div className="relative max-w-[800px] w-full rounded-3xl p-[3px] bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">
        <img
          src="/assets/investor/Animation].gif"
          className="rounded-3xl w-full h-full object-contain bg-black"
        />
      </div>
    </div>
  );
};

export default WorldClassWebsiteComponent;
