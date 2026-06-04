// app/plugAi/page.tsx
// This page uses its OWN Canvas 2D background (animated 3D cubes),
// NOT the shared WebGPU canvas. No useBackground() needed here.

import Background from "@/components/PlugAIComponent/Background";
import IntroBox from "@/components/PlugAIComponent/IntroBox";
import Card1 from "@/components/PlugAIComponent/Card1";
import Card2 from "@/components/PlugAIComponent/Card2";
import Card3 from "@/components/PlugAIComponent/Card3";
import Carousal from "@/components/PlugAIComponent/Carousal";

const page = () => {
  return (
    <>
      <div className="relative min-h-screen">
        <div className="fixed top-0 left-0 bg-blue-500 w-screen h-screen ">
          <Background />
        </div>

        <main className="relative z-10">
          <div className="container">
            <IntroBox />
            <Card1 />
            <Card2 />
            <Card3 />
            <Carousal />
          </div>
        </main>
      </div>
    </>
  );
};

export default page;