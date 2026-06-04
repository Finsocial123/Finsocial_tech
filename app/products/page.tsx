"use client";

import dynamic from "next/dynamic";

const WebGLScrollSpiral = dynamic(
  () => import("../ProductPageComponents/WebGLScrollSpiral"),
  { ssr: false }
);

const LoadingComponent = () => (
  <div className="min-h-screen w-full flex items-center justify-center bg-[#000000]">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mb-4"></div>
      <p className="text-white text-lg">Loading Experience...</p>
    </div>
  </div>
);

export default function Page() {
  return (
    <main className="relative">
      <WebGLScrollSpiral />
    </main>
  );
}