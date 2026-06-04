// app/three/ThreeManager.ts
// ─────────────────────────────────────────────────────────────────────────────
// Singleton that owns ONE WebGPURenderer + ONE Lenis + ONE animation loop.
// KEY FIX: transition() now queues the pathname if bootstrap() hasn't run yet,
// so page components can safely call useBackground() before the canvas mounts.
// ─────────────────────────────────────────────────────────────────────────────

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
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import Lenis from "@studio-freight/lenis";
import Particles, {
  defaultParams,
  IParticlesParams,
} from "@/app/hello/particle";

export interface SceneConfig {
  type: "box" | "octahedron" | "sphere" | "circle" | "plane";
  count?: number;
  particleSize?: number;
  maxVelocity?: number;
  metalness?: number;
  roughness?: number;
  bgColor?: number;
  light1Color?: [number, number, number];
  light2Color?: [number, number, number];
  light1Intensity?: number;
  light2Intensity?: number;
  bloomStrength?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
  rotate?: boolean;
  initialCameraZ?: number;
  minCameraZ?: number;
}

type RequiredConfig = Required<SceneConfig>;

const defaultConfig: RequiredConfig = {
  type:            "octahedron",
  count:           800,
  particleSize:    0.739,
  maxVelocity:     0.163,
  metalness:       0.75,
  roughness:       0.58,
  bgColor:         0x000000,
  light1Color:     [0.12, 0.89, 0.2],
  light2Color:     [0.12, 0.28, 1.0],
  light1Intensity: 4.46,
  light2Intensity: 3.8,
  bloomStrength:   0,
  bloomRadius:     0.63,
  bloomThreshold:  0,
  rotate:          true,
  initialCameraZ:  360,
  minCameraZ:      60,
};

// Only routes that use the WebGPU particle canvas.
// Any pathname NOT in this map → canvas is hidden automatically.
export const WEBGPU_ROUTES: Record<string, Partial<SceneConfig>> = {
  "/": {
    type:        "octahedron",
    light1Color: [0.12, 0.89, 0.2],
    light2Color: [0.12, 0.28, 1.0],
  },
  "/plugAi": {
    type:            "sphere",
    count:           600,
    particleSize:    0.6,
    maxVelocity:     0.12,
    light1Color:     [0.2, 0.5, 1.0],
    light2Color:     [0.0, 0.9, 0.8],
    light1Intensity: 5.0,
    light2Intensity: 4.0,
    bloomStrength:   0.3,
    bloomRadius:     0.5,
  },
};

function capCount(n: number): number {
  if (typeof navigator === "undefined") return n;
  const mobile = /Mobi|Android/i.test(navigator.userAgent);
  const cores  = navigator.hardwareConcurrency ?? 2;
  if (mobile || cores <= 2) return Math.min(n, 200);
  if (cores <= 4)           return Math.min(n, 500);
  return n;
}

function makeGeometry(type: string): BufferGeometry {
  switch (type) {
    case "box":        return new BoxGeometry();
    case "octahedron": return new OctahedronGeometry(1, 0);
    case "sphere":     return new SphereGeometry(1, 6, 4);
    case "circle":     return new CircleGeometry(1, 8);
    default:           return new PlaneGeometry();
  }
}

class ThreeManager {
  private static _inst: ThreeManager | null = null;
  static get instance(): ThreeManager {
    if (!ThreeManager._inst) ThreeManager._inst = new ThreeManager();
    return ThreeManager._inst;
  }

  private canvas:          HTMLCanvasElement | null = null;
  private renderer:        WebGPURenderer    | null = null;
  private camera:          PerspectiveCamera | null = null;
  private cameraCtrl:      OrbitControls     | null = null;
  private clock:           Clock             | null = null;
  private lenis:           Lenis             | null = null;
  private postprocessing:  PostProcessing    | null = null;
  private scene:           Scene             | null = null;
  private particles:       Particles         | null = null;

  private cfg          : RequiredConfig = defaultConfig;
  private currentPath    = "";
  private active         = false;
  private hidden         = false;
  private bootstrapped   = false;

  // Queue: stores pathname called before bootstrap() finished
  private pendingPathname: string | null = null;

  private targetZ  = defaultConfig.initialCameraZ;
  private currentZ = defaultConfig.initialCameraZ;
  private time     = { delta: 0, elapsed: 0 };

  private onFirstFrame?: () => void;
  private firstFrameDone = false;

  // ── Bootstrap: called once when BackgroundCanvas mounts ─────────────────
  async bootstrap(canvas: HTMLCanvasElement, onFirstFrame: () => void) {
    if (this.bootstrapped) return;
    this.bootstrapped = true;
    this.canvas       = canvas;
    this.onFirstFrame = onFirstFrame;

    this.renderer = new WebGPURenderer({ canvas, antialias: true });
    this.camera   = new PerspectiveCamera();
    this.clock    = new Clock();

    this.camera.position.set(0, 100, defaultConfig.initialCameraZ);
    this.camera.lookAt(0, 0, 0);

    this.cameraCtrl = new OrbitControls(this.camera, this.renderer.domElement);
    this.cameraCtrl.enableDamping = true;
    this.cameraCtrl.dampingFactor = 0.1;
    this.cameraCtrl.enabled       = false;

    this.lenis = new Lenis({
      duration:           1.2,
      easing:             (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation:        "vertical",
      gestureOrientation: "vertical",
      smoothWheel:        true,
      wheelMultiplier:    1,
      smoothTouch:        false,
      touchMultiplier:    2,
      infinite:           false,
    });

    window.addEventListener("resize", this.onResize);
    this.onResize();
    this.active = true;
    this.renderer.setAnimationLoop(this.animate);

    // Flush any transition() that was called before bootstrap() finished
    if (this.pendingPathname !== null) {
      const queued = this.pendingPathname;
      this.pendingPathname = null;
      await this.applyTransition(queued);
    }
  }

  // ── Called by useBackground() on every pathname change ──────────────────
  async transition(pathname: string) {
    if (pathname === this.currentPath) return;

    if (!this.bootstrapped) {
      // Not ready yet — store and bootstrap() will flush it
      this.pendingPathname = pathname;
      return;
    }

    await this.applyTransition(pathname);
  }

  private async applyTransition(pathname: string) {
    this.currentPath = pathname;

    if (!(pathname in WEBGPU_ROUTES)) {
      this.hidden = true;
      if (this.canvas) this.canvas.style.display = "none";
      return;
    }

    this.hidden = false;
    if (this.canvas) this.canvas.style.display = "";

    this.cfg      = { ...defaultConfig, ...WEBGPU_ROUTES[pathname] };
    this.targetZ  = this.cfg.initialCameraZ;
    this.currentZ = this.cfg.initialCameraZ;
    if (this.camera) this.camera.position.z = this.currentZ;

    this.lenis?.off("scroll", this.onScroll as any);
    this.lenis?.on("scroll",  this.onScroll as any);

    await this.rebuildScene();
  }

  private async rebuildScene() {
    if (!this.renderer || !this.camera) return;

    if (this.particles) {
      this.scene?.remove(this.particles);
      this.particles.material?.dispose();
      this.particles.geometry?.dispose();
      this.particles = null;
    }
    this.scene?.clear();

    const c = this.cfg;
    this.scene = new Scene();
    this.scene.background = new Color(c.bgColor);

    const params = {
      ...defaultParams,
      type:        c.type,
      count:       capCount(c.count),
      size:        c.particleSize,
      maxVelocity: c.maxVelocity,
      geometry:    makeGeometry(c.type),
      materialParams: { metalness: c.metalness, roughness: c.roughness },
    } as IParticlesParams;

    this.particles = new Particles(this.renderer!, params);
    this.particles.material.side =
      ["box", "octahedron", "sphere"].includes(c.type) ? FrontSide : DoubleSide;
    this.particles.material.flatShading = c.type === "sphere";
    this.particles.light1.color.setRGB(...c.light1Color);
    this.particles.light1.intensity = c.light1Intensity;
    this.particles.light2.color.setRGB(...c.light2Color);
    this.particles.light2.intensity = c.light2Intensity;
    this.scene.add(this.particles);

    this.postprocessing = new PostProcessing(this.renderer!);
    const scenePass  = pass(this.scene, this.camera);
    scenePass.setMRT(mrt({ output }));
    const outputPass = scenePass.getTextureNode();

    if (c.bloomStrength > 0) {
      const bloomPass = bloom(outputPass, c.bloomStrength, c.bloomRadius, c.bloomThreshold);
      this.postprocessing.outputNode = outputPass.add(bloomPass);
    } else {
      this.postprocessing.outputNode = outputPass;
    }
  }

  private animate = async (timestamp: number) => {
    if (!this.active) return;
    this.lenis?.raf(timestamp);
    if (this.hidden || !this.scene || !this.particles || !this.postprocessing) return;

    const zDiff = this.targetZ - this.currentZ;
    if (Math.abs(zDiff) > 0.01 && this.camera) {
      this.currentZ += zDiff * 0.08;
      this.camera.position.z = this.currentZ;
    }

    this.cameraCtrl?.update();

    if (this.clock) {
      this.time.delta    = this.clock.getDelta();
      this.time.elapsed += this.time.delta;
    }

    if (this.cfg.rotate) {
      this.particles.rotation.x = (this.particles.rotation.x + 0.001) % (Math.PI * 2);
      this.particles.rotation.y = (this.particles.rotation.y + 0.005) % (Math.PI * 2);
      this.particles.rotation.z = (this.particles.rotation.z + 0.003) % (Math.PI * 2);
    }

    await this.particles.update(this.time);
    await this.postprocessing.renderAsync();

    if (!this.firstFrameDone) {
      this.firstFrameDone = true;
      setTimeout(() => this.onFirstFrame?.(), 400);
    }
  };

  private onScroll = ({ scroll }: { scroll: number }) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress  = Math.min(scroll / maxScroll, 1);
    const eased     = 1 - Math.pow(1 - progress, 3);
    this.targetZ    = this.cfg.initialCameraZ -
      (this.cfg.initialCameraZ - this.cfg.minCameraZ) * eased;
  };

  private onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer?.setSize(w, h);
    if (this.camera) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  };

  destroy() {
    this.active       = false;
    this.bootstrapped = false;
    window.removeEventListener("resize", this.onResize);
    this.lenis?.destroy();
    this.renderer?.setAnimationLoop(null);
    if (this.particles) {
      this.scene?.remove(this.particles);
      this.particles.material?.dispose();
      this.particles.geometry?.dispose();
    }
    this.scene?.clear();
    (this.renderer as any)?.dispose?.();
    this.renderer    = null;
    this.camera      = null;
    this.particles   = null;
    this.scene       = null;
    ThreeManager._inst = null;
  }
}

export default ThreeManager;