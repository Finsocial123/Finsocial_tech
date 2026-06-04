"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import LandscapeTerrain from "./LandscapeTerrain";

function ResponsiveCamera({ scrollProgress }: { scrollProgress: number }) {
  const { camera, size } = useThree();

  useFrame(() => {
    const aspect = size.width / size.height;
    const isPortrait = aspect < 1;

    const p = THREE.MathUtils.smoothstep(scrollProgress, 0, 1);

    if (isPortrait) {
      camera.fov = 45;

      camera.position.set(
        0,
        THREE.MathUtils.lerp(17, 14, p),
        THREE.MathUtils.lerp(14, 11, p)
      );

      camera.lookAt(0, THREE.MathUtils.lerp(7, 2, p), -180);
    } else {
      camera.fov = 60;

      camera.position.set(
  0,
  THREE.MathUtils.lerp(11, 7.2, p),
  THREE.MathUtils.lerp(8.5, 5, p)
);

camera.lookAt(0, THREE.MathUtils.lerp(7, 1, p), -180);
    }

    camera.updateProjectionMatrix();
  });

  return null;
}

function AnimatedSky({ scrollProgress }: { scrollProgress: number }) {
  const skyRef = useRef<any>(null);

  useFrame(() => {
    if (!skyRef.current) return;

    const p = THREE.MathUtils.smoothstep(scrollProgress, 0, 1);

    skyRef.current.material.uniforms.sunPosition.value.set(
      0,
      THREE.MathUtils.lerp(0.28, 0.12, p),
      -1
    );
  });

  return (
    <Sky
      ref={skyRef}
      distance={450000}
      sunPosition={[0, 0.28, -1]}
      turbidity={1}
      rayleigh={0.025}
      mieCoefficient={0.0003}
      mieDirectionalG={0.9999}
    />
  );
}

export default function InteractiveLandscapeScene({
  scrollProgress,
}: {
  scrollProgress: number;
}) {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <Canvas gl={{ antialias: true }} dpr={[1, 1.5]}>
      <ResponsiveCamera scrollProgress={scrollProgress} />

      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 16, 360]} />

      <ambientLight intensity={1} />

      <AnimatedSky scrollProgress={scrollProgress} />

      <LandscapeTerrain
        mouseRef={mouseRef}
        scrollProgress={scrollProgress}
      />
    </Canvas>
  );
}