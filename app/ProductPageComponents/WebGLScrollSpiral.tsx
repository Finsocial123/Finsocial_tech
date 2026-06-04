import React, { useEffect, useRef } from "react";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { MessageSquare } from "lucide-react";

import Globe from "./Globe";
import EmpoweringSection from "./EmpoweringSection";
import WorldClassWebsiteComponent from "./WorldClassWebsiteComponent";
import KeyPlatformFeaturesComponent from "./KeyPlatformFeaturesComponent";
import MultiAgentSystemComponent from "./MultiAgentSystemComponent";
import TradingIdeasComponent from "./TradingIdeasComponent";

gsap.registerPlugin(ScrollTrigger);

// Fragment Shader
const fragmentShader = `
#define TWO_PI 6.2831853072
#define PI 3.14159265359

precision highp float;

uniform float globaltime;
uniform vec2 resolution;
uniform float aspect;
uniform float scroll;
uniform float velocity;

const float timescale = 0.15;
const float displace = 0.03;
const float gridSize = 20.0;
const int layers = 3;
const float detail = 2.0;
const float wave = 1.0;

vec2 rotate(vec2 v, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return v * mat2(c, -s, s, c);
}

vec3 coordToHex(vec2 coord, float scale, float angle) {
    vec2 c = rotate(coord, angle);
    float q = (1.0 / 3.0 * sqrt(3.0) * c.x - 1.0 / 3.0 * c.y) * scale;
    float r = 2.0 / 3.0 * c.y * scale;
    return vec3(q, r, -q - r);
}

vec3 hexToCell(vec3 hex, float m) {
    return fract(hex / m) * 2.0 - 1.0;
}

float absMax(vec3 v) {
    return max(max(abs(v.x), abs(v.y)), abs(v.z));
}

float nsin(float value) {
    return sin(value * TWO_PI) * 0.5 + 0.5;
}

float hexToFloat(vec3 hex, float amt) {
    return mix(absMax(hex), 1.0 - length(hex) / sqrt(3.0), amt);
}

float calc(vec3 hex, float time, float len) {
    float value = 0.0;

    for (int i = 0; i < layers; i++) {
        vec3 cell = hexToCell(hex, 1.0 + float(i));
        value += nsin(
            hexToFloat(
                cell,
                nsin(len * wave + time + float(i) / float(layers))
            ) * detail + nsin(time * 0.5)
        );
    }

    return value / float(layers);
}

void main(void) {
    vec2 tx = (gl_FragCoord.xy / resolution.xy - 0.5) * vec2(aspect, 1.0) * 2.0;
    float time = globaltime * timescale - scroll;
    float invScroll = 1.0 - scroll;
    float rgb[3];
    float len = 1.0 - length(tx) * 0.3;
    float zoom = nsin(time * 0.1) + len * velocity * 3.0;
    float angle = TWO_PI * nsin(time * 0.05) + PI * len * scroll;
    vec3 hex = coordToHex(tx, gridSize * zoom, angle);

    for (int i = 0; i < 3; i++) {
        float time2 = time + float(i) * displace * invScroll;
        rgb[i] = pow(calc(hex, time2, len), 3.0) * (0.2 + 0.8 * sin(PI * len * 0.5));
    }

    
            // Brand Palette (Dark-first)
vec3 darkBase     = vec3(0.03, 0.05, 0.08);   // Deep midnight blue  #081524
vec3 deepBlue     = vec3(0.10, 0.20, 0.60);   // Rich deep blue      #193399
vec3 oceanCyan    = vec3(0.20, 0.65, 0.85);   // Vibrant cyan glow   #34A6D9
vec3 iceGlow      = vec3(0.70, 0.90, 1.00);   // Soft icy highlight  #B3E6FF

vec3 spiral = vec3(rgb[0], rgb[1], rgb[2]);

float highlight = pow(spiral.r, 3.0);   // stronger highlights on peaks

vec3 color = darkBase;
color = mix(color, deepBlue,   spiral.r * 0.40);   // base blue texture
color = mix(color, oceanCyan, spiral.g * 0.55);    // main cyan tone
color += iceGlow * highlight * 0.25;               // soft shimmering highlights

gl_FragColor = vec4(color, 1.0);


}
`;

// Vertex Shader
const vertexShader = `
attribute vec2 position;
void main() {
    gl_Position = vec4(3.0 * position, 0.0, 1.0);
}
`;

const WebGLScrollSpiral: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined); // 1. Add a ref to the scrollable content container
  const mainContainerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    let scroll = 0.0;
    let velocity = 0.0;
    // Initialize WebGL context with alpha enabled for transparency
    const gl = canvas.getContext("webgl", {
      alpha: false,
      premultipliedAlpha: false,
      antialias: true,
      preserveDrawingBuffer: false,
    }) as WebGLRenderingContext | null;

    if (!gl) {
      console.error("WebGL not supported");
      return;
    }

    console.log("WebGL initialized successfully");

    // Simple REGL-like implementation
    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) {
        console.error("Failed to create shader");
        return null;
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compilation error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      console.log(
        `${
          type === gl.VERTEX_SHADER ? "Vertex" : "Fragment"
        } shader compiled successfully`
      );
      return shader;
    };

    const program = gl.createProgram();
    if (!program) {
      console.error("Failed to create program");
      return;
    }

    const vShader = createShader(gl.VERTEX_SHADER, vertexShader);
    const fShader = createShader(gl.FRAGMENT_SHADER, fragmentShader);

    if (!vShader || !fShader) {
      console.error("Failed to create shaders");
      return;
    }

    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program linking error:", gl.getProgramInfoLog(program));
      return;
    }

    console.log("Program linked successfully");

    gl.useProgram(program);

    // Setup vertex buffer
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, 0, 0, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Get uniform locations
    const uniforms = {
      globaltime: gl.getUniformLocation(program, "globaltime"),
      resolution: gl.getUniformLocation(program, "resolution"),
      aspect: gl.getUniformLocation(program, "aspect"),
      scroll: gl.getUniformLocation(program, "scroll"),
      velocity: gl.getUniformLocation(program, "velocity"),
    };

    const startTime = Date.now();

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const aspect = width / height;

      canvas.width = Math.floor(512 * aspect);
      canvas.height = 512;

      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const render = () => {
      const time = (Date.now() - startTime) / 1000;
      const aspect = canvas.width / canvas.height; // 2. CORRECT SCROLL CALCULATION (Local Scroll)

      let localScroll = 0.0;
      const mainEl = mainContainerRef.current;

      if (mainEl) {
        const rect = mainEl.getBoundingClientRect();

        // The total scrollable distance for the effect:
        // 500vh (main height) - 100vh (sticky area height) = 400vh
        const scrollHeight = mainEl.offsetHeight - window.innerHeight;

        // currentScroll is how far the top of the main container
        // has moved past the top of the viewport (0).
        // It starts at a positive value and moves to negative.
        // We want scroll=0 when rect.top is 0, so we use -rect.top.
        const currentScroll = -rect.top;

        if (scrollHeight > 0) {
          // Normalize the scroll value (clamped between 0.0 and 1.0)
          localScroll = Math.min(
            1.0,
            Math.max(0.0, currentScroll / scrollHeight)
          );
        }
      }

      // Use the local scroll value to drive the uniform
      scroll = localScroll; // Clear and draw

      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uniforms.globaltime, time);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.aspect, aspect);
      gl.uniform1f(uniforms.scroll, scroll); // <-- NOW LOCAL
      gl.uniform1f(uniforms.velocity, velocity);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      animationRef.current = requestAnimationFrame(render);
    };

    window.addEventListener("resize", resize);
    resize();

    render();
    // Cleanup
    return () => {
      console.log("Cleaning up WebGL");
      window.removeEventListener("resize", resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      gl.deleteProgram(program);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      gl.deleteBuffer(positionBuffer);
    };
  }, []);

  //snap scroll

  useGSAP(() => {
    ScrollTrigger.matchMedia({
      "(min-width: 1024px)": function () {
        gsap.to(mainContainerRef.current, {
          scrollTrigger: {
            trigger: mainContainerRef.current,
            start: "top top",
            end: "bottom bottom",
            snap: {
              snapTo: [0, 0.2, 0.4, 0.6, 0.8, 1],
              duration: { min: 0.1, max: 0.2 },
              ease: "power1.out",
            },
            anticipatePin: 1,
            invalidateOnRefresh: true,
           
          },
        });
      },

      "(max-width: 1023px)": function () {},
    });
  }, []);

  return (
    <div className="relative">
      {/* 1. The WebGL Canvas (Sticks as Background - Z-index 0) */}
      <canvas
        ref={canvasRef}
        id="webgl-canvas"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh", // Must be 100vh
          zIndex: 0,
          display: "block",
        }}
      />
      <div></div>
      {/* 2. Main Content Wrapper (Provides Scroll Space - Z-index 2) */}
      <main
        ref={mainContainerRef}
        className="relative z-[1] min-h-[400vh]  bg-black/40"
      >
        <div>
        <Globe />
        </div>

        <EmpoweringSection />

        {/* first box */}
        <WorldClassWebsiteComponent />

        {/* second box */}
        <KeyPlatformFeaturesComponent />

        {/* third box */}
        <MultiAgentSystemComponent />

        {/* fourth box */}
        <TradingIdeasComponent />
      </main>
    </div>
  );
};

export default WebGLScrollSpiral;
