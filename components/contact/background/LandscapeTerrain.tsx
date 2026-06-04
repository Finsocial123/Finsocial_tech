"use client";

import * as THREE from "three";
import { useFrame, useLoader, extend } from "@react-three/fiber";
import { shaderMaterial } from "@react-three/drei";
import { useMemo, useRef } from "react";
import vertexShader from "../shaders/landscapeVertex";
import fragmentShader from "../shaders/landscapeFragment";

const LandscapeMaterial = shaderMaterial(
  {
    time: 0,
    distortCenter: 0.08,
    roadWidth: 0.5,
    pallete: null,
    speed: 0.7,
    maxHeight: 10,
    fogColor: new THREE.Color(0x000000),
    fogNear: 16,
    fogFar: 360,
    color: new THREE.Color(1, 1, 1),
  },
  vertexShader,
  fragmentShader
);

extend({ LandscapeMaterial });

export default function LandscapeTerrain({
  palettePath = "/img/pallete6.png",
  mouseRef,
  scrollProgress,
}: {
  palettePath?: string;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: number;
}) {
  const materialRef = useRef<any>(null);
  const texture = useLoader(THREE.TextureLoader, palettePath);

  const geometry = useMemo(() => {
    return new THREE.PlaneGeometry(100, 400, 400, 400);
  }, []);

  useFrame(({ clock, size }) => {
    if (!materialRef.current) return;

    const t = clock.getElapsedTime();
    const p = THREE.MathUtils.smoothstep(scrollProgress, 0, 1);

    materialRef.current.time = t * 0.65;
    materialRef.current.distortCenter = 0.08 + Math.sin(t * 0.8) * 0.025;

    const y = mouseRef.current.y;
    const mouseHeight = THREE.MathUtils.mapLinear(y, 0, size.height, 18, 7);

    // Start calmer, then reveal stronger terrain gradually
    const targetHeight = THREE.MathUtils.lerp(6, mouseHeight, p);

    materialRef.current.maxHeight = THREE.MathUtils.lerp(
      materialRef.current.maxHeight ?? 10,
      targetHeight,
      0.08
    );
  });

  return (
    <mesh
      geometry={geometry}
      position={[0, 0, -180]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <landscapeMaterial
        ref={materialRef}
        pallete={texture}
        fog
      />
    </mesh>
  );
}