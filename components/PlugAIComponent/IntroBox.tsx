import React from "react";

const IntroBox = () => {
  return (
    <div className="relative max-w-7xl  mx-auto h-full  py-8 z-50 pointer-events-auto">
      <div className=" backdrop-blur-sm">
        <div className=" h-[90vh] bg-white/5  rounded-3xl  text-white flex flex-col items-center justify-center p-8">
          {/* Logo/Icon */}
          <div className="w-24 h-24  rounded-lg flex items-center justify-center mb-8">
            {/* You can replace this with an actual image if you have one */}
            <img src="/assets/plug Ai/plug-ai.png" alt="plug Ai logo" />
          </div>

          {/* Main Title */}
          <h1 className="text-3xl md:text-6xl font-extrabold text-center md:mb-4 mb-1">
            Introducing
          </h1>
          <h2 className="text-3xl md:text-6xl font-extrabold text-center mb-2 ">
            {" "}
            {/* Added amber-500 for the accent color */}
            PLUG AI - AI Lab Platform
          </h2>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-white text-center max-w-5xl mb-24">
            The next generation environment designed to speed up AI innovation &
            deployment
          </p>

          {/* Features Section */}
          <div className="hidden md:block">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-4xl w-full">
              {/* Feature 1 */}
              <div className="flex flex-row justify-center items-center text-center gap-4">
                <p className="text-lg text-white mb-3">
                  Turn your idea into production in seconds.
                </p>
                <div className="w-3 h-2 rounded-full border border-neutral-500 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white"></div>{" "}
                  {/* Filled dot */}
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex flex-row justify-center items-center text-center gap-4">
                <p className="text-lg text-white mb-3">
                  Pay-as-you-use policy for clear pricing
                </p>
                <div className="w-3 h-2 rounded-full border border-neutral-500 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white"></div>{" "}
                  {/* Filled dot */}
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex flex-col items-center text-center">
                <p className="text-lg text-white mb-3">
                  GPU & CPU allocation optimizable platform
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Setting a dark background for the overall section to match the image */}
      </div>
    </div>
  );
};

export default IntroBox;
