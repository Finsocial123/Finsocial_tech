import Image from "next/image";
import React from "react";

const KeyPlatformFeaturesComponent = () => {
  return (
    <div className="min-h-screen  text-white px-4">
      {/* Header */}
      <h1 className="text-2xl md:text-7xl font-bold text-center text-white leading-tight mb-8 md:mb-6">
        Key Platform Features
      </h1>

      {/* Grid Container */}
      <div className="max-w-[1000px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Feature 1: 24/7 Global Market Access */}
        <div className="relative bg-zinc-900 border mr-5 border-zinc-800 rounded-2xl overflow-hidden group hover:border-zinc-700 transition-all duration-300 h-[250px] md:h-[300px]">
          <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
            <Image
              src="/assets/products/keyF2.gif"
              alt="Personalized AI Agents"
              fill
              className="w-full h-full object-contain"
            />
          </div>
          {/* Overlay Title */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-6 md:p-4">
            <h2 className="text-lg md:text-xl font-bold text-center text-white">
              24/7 Global Market Access
            </h2>
          </div>
        </div>

        {/* Feature 2: Personalized AI Agents */}
        <div className="relative bg-zinc-900 border ml-5 border-zinc-800 rounded-2xl overflow-hidden group hover:border-zinc-700 transition-all duration-300 h-[250px] md:h-[300px]">
          <div className="w-full h-full flex items-center justify-center">
            <Image
              src="/assets/products/keyF3.gif"
              alt="Personalized AI Agents"
              fill
              className="w-full h-full object-contain"
            />
          </div>
          {/* Overlay Title */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-6 md:p-4">
            <h2 className="text-lg md:text-xl font-bold text-center text-white">
              Personalized AI Agents
            </h2>
          </div>
        </div>

        {/* Feature 3: AI-Powered Backtesting */}
        <div className="relative bg-zinc-900 border mr-5 border-zinc-800 rounded-2xl overflow-hidden group hover:border-zinc-700 transition-all duration-300 h-[250px] md:h-[300px]">
          <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
            <Image
              src="/assets/products/keyF4.gif"
              alt="Personalized AI Agents"
              fill
              className="w-full h-full object-contain"
            />
          </div>
          {/* Overlay Title */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-6 md:p-4">
            <h2 className="text-lg md:text-xl font-bold text-center text-white">
              AI-Powered Backtesting
            </h2>
          </div>
        </div>

        {/* Feature 4: Gamification and Social */}
        <div className="relative bg-zinc-900 border ml-5 border-zinc-800 rounded-2xl overflow-hidden group hover:border-zinc-700 transition-all duration-300 h-[250px] md:h-[300px]">
          <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
            <Image
              src="/assets/products/keyF1.gif"
              alt="Personalized AI Agents"
              fill
              className="w-full h-full object-contain"
            />
          </div>
          {/* Overlay Title */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-6 md:p-4">
            <h2 className="text-lg md:text-xl font-bold text-center text-white">
              Gamification and Social
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyPlatformFeaturesComponent;
