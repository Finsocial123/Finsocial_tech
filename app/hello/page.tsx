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
import { Pane } from "tweakpane";

import Particles, { defaultParams, IParticlesParams } from "./particle";

export default function Hello() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    let pane: Pane, debugFolder: any;
    let rafId: number | null = null;
    let scrollHandlerAttached = false;

    // Initialize everything
    init();

    function init() {
      urlParams = new URLSearchParams(window.location.search);
      particlesParams = {
        ...defaultParams,
        type: urlParams.get("type") ?? "octahedron",
        count: urlParams.get("count")
          ? parseInt(urlParams.get("count")!)
          : defaultParams.count,
      };

      // ✅ Use canvasRef safely
      renderer = new WebGPURenderer({
        canvas: canvasRef.current!,
        antialias: true,
      });

      scene = new Scene();
      camera = new PerspectiveCamera();
      camera.position.set(0, 100, 300); // Initial position
      camera.lookAt(0, 0, 0);

      // === Scroll-based Camera Zoom (Fixed) ===
      let initialZ = 300;
      let targetZ = initialZ;
      let currentZ = initialZ;

      const handleScroll = () => {
        console.log("Scroll Y:", window.scrollY, "Target Z:", targetZ);

        const scrollY = window.scrollY || window.pageYOffset;
        // Zoom IN when scrolling down: smaller z → closer camera
        targetZ = Math.max(60, initialZ + scrollY * 0.2);
      };

      window.addEventListener("scroll", handleScroll);
      scrollHandlerAttached = true;

      // Smooth zoom interpolation
      const smoothZoom = () => {

        currentZ += (targetZ - currentZ) * 0.08; // ✅ correct direction
        if (camera) {
          camera.position.z = currentZ;
          camera.updateProjectionMatrix();
        }
        rafId = requestAnimationFrame(smoothZoom);
      };
      smoothZoom();

      // === Camera Controls ===
      cameraCtrl = new OrbitControls(camera, renderer.domElement);
      cameraCtrl.enableDamping = true;
      cameraCtrl.dampingFactor = 0.1;

      // === Postprocessing ===
      postprocessing = new PostProcessing(renderer);
      const scenePass = pass(scene, camera);
      scenePass.setMRT(mrt({ output }));
      const outputPass = scenePass.getTextureNode();
      bloomPass = bloom(outputPass, 0.25, 0, 0);
      postprocessing.outputNode = outputPass.add(bloomPass);

      clock = new Clock();
      updateSize();
      window.addEventListener("resize", updateSize);

      initScene();
      initDebug();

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
      scene.add(particles);
    }

    function initDebug() {
      pane = new Pane();
      debugFolder = pane.addFolder({ title: "Debug", expanded: true });

      debugFolder.addBinding(sceneParams, "pause");
      debugFolder.addBinding(sceneParams, "rotate");

      const countOptions = [
        { value: 100000, text: "100k" },
        { value: 250000, text: "250k" },
        { value: 500000, text: "500k" },
        { value: 1000000, text: "1M" },
        { value: 2000000, text: "2M" },
        { value: 4000000, text: "4M" },
      ];

      debugFolder
        .addBinding(particlesParams, "count", { options: countOptions })
        .on("change", (ev: any) => {
          urlParams.set("count", ev.value);
          window.location.search = urlParams.toString();
        });

      const geoOptions = [
        { value: "box", text: "Box" },
        { value: "circle", text: "Circle" },
        { value: "octahedron", text: "Octahedron" },
        { value: "plane", text: "Plane" },
        { value: "sphere", text: "Sphere" },
      ];

      debugFolder
        .addBinding(particlesParams, "type", { options: geoOptions })
        .on("change", (ev: any) => {
          urlParams.set("type", ev.value);
          window.location.search = urlParams.toString();
        });

      debugFolder
        .addBinding(particles.uniforms.size, "value", {
          label: "size",
          min: 0.1,
          max: 5,
          step: 0.001,
        })
        .on("change", (ev: any) => {
          particlesParams.size = ev.value;
        });

      debugFolder
        .addBinding(particles.uniforms.maxVelocity, "value", {
          label: "max velocity",
          min: 0,
          max: 0.3,
          step: 0.0001,
        })
        .on("change", (ev: any) => {
          particlesParams.maxVelocity = ev.value;
        });

      debugFolder
        .addBinding(particles.material, "metalness", {
          min: 0,
          max: 1,
          step: 0.01,
        })
        .on("change", (ev: any) => {
          particlesParams.materialParams!.metalness = ev.value;
        });

      debugFolder
        .addBinding(particles.material, "roughness", {
          min: 0,
          max: 1,
          step: 0.01,
        })
        .on("change", (ev: any) => {
          particlesParams.materialParams!.roughness = ev.value;
        });

      debugFolder.addBinding(particles.light1, "color", {
        label: "light1",
        color: { type: "float" },
      });
      debugFolder.addBinding(particles.light1, "intensity", {
        min: 0,
        max: 10,
        step: 0.01,
      });
      debugFolder.addBinding(particles.light2, "color", {
        label: "light2",
        color: { type: "float" },
      });
      debugFolder.addBinding(particles.light2, "intensity", {
        min: 0,
        max: 10,
        step: 0.01,
      });

      debugFolder.addBinding(bloomPass.strength, "value", {
        label: "bloom strength",
        min: 0,
        max: 3,
        step: 0.001,
      });
      debugFolder.addBinding(bloomPass.radius, "value", {
        label: "bloom radius",
        min: 0,
        max: 1,
        step: 0.001,
      });
      debugFolder.addBinding(bloomPass.threshold, "value", {
        label: "bloom threshold",
        min: 0,
        max: 1,
        step: 0.001,
      });
    }

    async function animate() {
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

    // ✅ Cleanup everything properly
    return () => {
      window.removeEventListener("resize", updateSize);
      if (scrollHandlerAttached)
        window.removeEventListener("scroll", () => {});
      if (rafId !== null) cancelAnimationFrame(rafId);
      try {
        renderer?.setAnimationLoop(null);
        if (typeof (renderer as any)?.dispose === "function") {
          (renderer as any).dispose();
        }
      } catch (e) {
        console.warn("Renderer cleanup failed:", e);
      }
      pane?.dispose?.();
    };
  }, []);

   return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full z-0"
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
