"use client";
import { useEffect, useRef } from "react";
import {
  BoxGeometry,
  CircleGeometry,
  Clock,
  Color,
  DoubleSide,
  FrontSide,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PostProcessing,
  Scene,
  SphereGeometry,
  WebGPURenderer,
  BufferGeometry,
} from "three/webgpu";
import { mrt, output, pass } from "three/tsl";
import { bloom, BloomNode } from "three/addons/tsl/display/BloomNode.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import Lenis from "@studio-freight/lenis";

import Particles, { defaultParams, IParticlesParams } from "./hello/particle";

import { useAppDispatch, useAppSelector } from "@/store/hook";
import { loadingComplete } from "@/store/slices/loadingSlice";

export default function BackgroundMoniter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  //loading state
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!canvasRef.current) return;

    let renderer: WebGPURenderer,
      scene: Scene,
      camera: PerspectiveCamera,
      cameraCtrl: OrbitControls,
      clock: Clock;
    let width: number, height: number;
    let particles: Particles;
    let postprocessing: PostProcessing;
    let bloomPass: BloomNode;
    const time = { delta: 0, elapsed: 0 };

    let urlParams: URLSearchParams;
    let particlesParams: Partial<IParticlesParams> & { type?: string };
    const sceneParams = { pause: false, rotate: true };

    let lenis: Lenis;

    // Camera zoom configuration for 8 sections
    const INITIAL_Z = 360;
    const MIN_Z = 60;
    const SECTIONS = 8;

    let targetZ = INITIAL_Z;
    let currentZ = INITIAL_Z;

    // 🎨 CUSTOMIZATION PARAMETERS - Change these values
    const visualParams = {
      // Bloom settings
      bloomStrength: 0,
      bloomRadius: 0.63,
      bloomThreshold: 0,

      // Particle settings
      particleSize: 0.739,
      maxVelocity: 0.163,

      // Material settings
      metalness: 0.75,
      roughness: 0.58,

      // Light colors (RGB values 0-1)
      light1Color: { r: 0.12, g: 0.89, b: 0.2 },
      light2Color: { r: 0.12, g: 0.28, b: 1 },
      light1Intensity: 4.46,
      light2Intensity: 3.8,
    };

    // Initialize everything

    //add to load the loading bar first
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        init();
      });
    });

    function init() {
      urlParams = new URLSearchParams(window.location.search);
      particlesParams = {
        ...defaultParams,
        type: urlParams.get("type") ?? "octahedron",
        count: urlParams.get("count")
          ? parseInt(urlParams.get("count")!)
          : defaultParams.count,
        size: visualParams.particleSize,
        maxVelocity: visualParams.maxVelocity,
        materialParams: {
          metalness: visualParams.metalness,
          roughness: visualParams.roughness,
        },
      };

      // Initialize Lenis for smooth scrolling
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
      });

      // Initialize renderer
      renderer = new WebGPURenderer({
        canvas: canvasRef.current!,
        antialias: true,
      });

      scene = new Scene();
      camera = new PerspectiveCamera();
      camera.position.set(0, 100, INITIAL_Z);
      camera.lookAt(0, 0, 0);

      // Lenis scroll handler for camera zoom
      lenis.on("scroll", ({ scroll }: { scroll: number }) => {
        // Get total document height
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;

        // Calculate progress (0 to 1)
        const scrollProgress = Math.min(scroll / maxScroll, 1);

        // Apply easing curve for smooth zoom
        // Using easeOutCubic for natural deceleration
        const easeProgress = 1 - Math.pow(1 - scrollProgress, 3);

        // Calculate target Z position
        targetZ = INITIAL_Z - (INITIAL_Z - MIN_Z) * easeProgress;
      });

      // Camera Controls (disabled to prevent interference with scroll)
      cameraCtrl = new OrbitControls(camera, renderer.domElement);
      cameraCtrl.enableDamping = true;
      cameraCtrl.dampingFactor = 0.1;
      cameraCtrl.enabled = false;

      // Postprocessing
      postprocessing = new PostProcessing(renderer);
      const scenePass = pass(scene, camera);
      scenePass.setMRT(mrt({ output }));
      const outputPass = scenePass.getTextureNode();
      bloomPass = bloom(
        outputPass,
        visualParams.bloomStrength,
        visualParams.bloomRadius,
        visualParams.bloomThreshold
      );
      postprocessing.outputNode = outputPass.add(bloomPass);

      clock = new Clock();
      updateSize();
      window.addEventListener("resize", updateSize);

      initScene();

      // Start animation loop
      renderer.setAnimationLoop(animate);
    }

    function initScene() {
      scene.background = new Color(0x000000);
      createParticles();
    }

    function createParticles() {
      particlesParams.geometry = getGeometry(particlesParams.type!);
      particles = new Particles(renderer, particlesParams as IParticlesParams);

      particles.material.side = ["box", "octahedron", "sphere"].includes(
        particlesParams.type!
      )
        ? FrontSide
        : DoubleSide;

      particles.material.flatShading = particlesParams.type === "sphere";

      // Apply light colors and intensities
      particles.light1.color.setRGB(
        visualParams.light1Color.r,
        visualParams.light1Color.g,
        visualParams.light1Color.b
      );
      particles.light1.intensity = visualParams.light1Intensity;

      particles.light2.color.setRGB(
        visualParams.light2Color.r,
        visualParams.light2Color.g,
        visualParams.light2Color.b
      );
      particles.light2.intensity = visualParams.light2Intensity;

      scene.add(particles);
    }

    let firstFrameRendered = false;

    async function animate() {
      // Update Lenis smooth scroll
      lenis.raf(Date.now());

      // Smooth camera zoom interpolation with damping
      currentZ += (targetZ - currentZ) * 0.08;
      if (camera) {
        camera.position.z = currentZ;
        camera.updateProjectionMatrix();
      }

      if (cameraCtrl) cameraCtrl.update();
      time.delta = clock.getDelta();

      if (!sceneParams.pause) {
        time.elapsed += time.delta;
        await particles.update(time);

        if (sceneParams.rotate) {
          particles.rotation.x = (particles.rotation.x + 0.001) % (Math.PI * 2);
          particles.rotation.y = (particles.rotation.y + 0.005) % (Math.PI * 2);
          particles.rotation.z = (particles.rotation.z + 0.003) % (Math.PI * 2);
        }
      }

      await postprocessing.renderAsync();

      if (!firstFrameRendered) {
        setTimeout(() => {
          dispatch(loadingComplete());
        }, 1000);
        firstFrameRendered = true;
      }
    }

    function updateSize() {
      width = window.innerWidth;
      height = window.innerHeight;
      if (renderer && camera) {
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    }

    // Cleanup
    return () => {
      window.removeEventListener("resize", updateSize);
      lenis?.destroy();

      try {
        renderer?.setAnimationLoop(null);
        if (typeof (renderer as any)?.dispose === "function") {
          (renderer as any).dispose();
        }
      } catch (e) {
        console.warn("Renderer cleanup failed:", e);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none"
    />
  );
}

function getGeometry(type: string): BufferGeometry {
  switch (type) {
    case "box":
      return new BoxGeometry();
    case "octahedron":
      return new OctahedronGeometry(1, 0);
    case "sphere":
      return new SphereGeometry(1, 6, 4);
    case "circle":
      return new CircleGeometry(1, 8);
    default:
      return new PlaneGeometry();
  }
}
