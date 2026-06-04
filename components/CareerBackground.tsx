"use client";

import React, { useEffect, useRef } from "react";

const CareerBackground = () => {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const rafRef       = useRef<number>(0);
  const startTimeRef = useRef(performance.now());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      // These flags meaningfully improve mobile GPU performance
      antialias:        false, // we don't need AA on a fullscreen shader
      powerPreference:  "high-performance",
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      console.warn("WebGL not supported");
      return;
    }

    // ── Vertex shader — unchanged, it's trivial ──────────────────────────────
    const vertSrc = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // ── Fragment shader — key optimisations explained in comments ────────────
    const fragSrc = `
      precision mediump float;

      uniform vec2  u_resolution;
      uniform float u_time;
      uniform float u_quality;   /* 1.0 = full, 0.5 = half on mobile */

      /* ── Colours ── */
      const vec3 bgColor   = vec3(0.01, 0.16, 0.42);
      const vec3 rectColor = vec3(0.01, 0.26, 0.57);

      /* ── Noise config ── */
      const float NOISE_INTENSITY  = 2.8;
      const float NOISE_DEFINITION = 0.6;
      const vec2  GLOW_POS         = vec2(-2.0, 0.0);

      /* ── Rect particles ── */
      /* OPTIMISATION: reduce particle count at runtime via u_quality.
         Desktop: 60  Mobile: 30  — halved draw calls inside the loop.  */
      const float TOTAL    = 60.0;
      const float MIN_SIZE = 0.03;
      const float MAX_SIZE = 0.05;       /* was 0.08-0.03=0.05, kept same */
      const float Y_DIST   = 0.5;

      /* ── Helpers ── */
      float random(vec2 co) {
        return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
      }

      /* OPTIMISATION: single-octave noise on mobile (u_quality < 1).
         Full fbm (4 octaves) is expensive; 1 octave is 4× cheaper and
         the visual difference at mobile resolutions is imperceptible.   */
      float noise(vec2 p) {
        p *= NOISE_INTENSITY;
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(random(i),              random(i + vec2(1.0, 0.0)), u.x),
          mix(random(i + vec2(0.0,1.0)), random(i + vec2(1.0,1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 uv) {
        uv *= 5.0;
        mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
        float f = 0.5000 * noise(uv); uv = m * uv;

        /* Extra octaves only on desktop */
        if (u_quality > 0.6) {
          f += 0.2500 * noise(uv); uv = m * uv;
          f += 0.1250 * noise(uv); uv = m * uv;
          f += 0.0625 * noise(uv);
        }

        return 0.5 + 0.5 * f;
      }

      vec3 bg(vec2 uv) {
        float vel      = u_time / 1.6;
        float intensity = sin(uv.x * 3.0 + vel * 2.0) * 1.1 + 1.5;
        uv.y -= 2.0;
        vec2  bp = uv + GLOW_POS;
        uv  *= NOISE_DEFINITION;
        float rb = fbm(vec2(uv.x * 0.5 - vel * 0.03, uv.y)) * 0.1;
        uv += rb;
        float rz = fbm(uv * 0.9 + vec2(vel * 0.35, 0.0));
        rz *= dot(bp * intensity, bp) + 1.2;
        vec3 col = bgColor / (0.1 - rz);
        return sqrt(abs(col));
      }

      float rectangle(vec2 uv, vec2 pos, float w, float h, float blur) {
        vec2 d = (vec2(w, h) + 0.01) * 0.5 - abs(uv - pos);
        d = smoothstep(0.0, blur, d);
        return d.x * d.y;
      }

      mat2 rotate2d(float a) {
        return mat2(cos(a), -sin(a), sin(a), cos(a));
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution * 2.0 - 1.0;
        uv.x *= u_resolution.x / u_resolution.y;

        vec3 color = bg(uv) * (2.0 - abs(uv.y * 2.0));

        float velX = -u_time / 8.0;
        float velY =  u_time / 10.0;

        /* OPTIMISATION: on mobile (u_quality=0.5) step by 2 → 30 iterations.
           We achieve this by multiplying the loop variable by (1/u_quality)
           which doubles the step when quality is 0.5.                    */
        float step = 1.0 / u_quality;          /* 1 on desktop, 2 on mobile */

        for (float i = 0.0; i < TOTAL; i += 1.0) {
          /* Skip odd indices on mobile */
          if (u_quality < 0.6 && mod(i, 2.0) > 0.5) continue;

          float index = i / TOTAL;
          float rnd   = random(vec2(index));

          float px = fract(velX * rnd + index) * 4.0 - 2.0;
          float py = sin(index * rnd * 1000.0 + velY) * Y_DIST;
          float pz = (MAX_SIZE - MIN_SIZE) * rnd + MIN_SIZE;

          vec2 uvRot = uv - vec2(px, py) + pz * 0.5;
          uvRot = rotate2d(i + u_time * 0.5) * uvRot;
          uvRot += vec2(px, py) + pz * 0.5;

          float rect = rectangle(uvRot, vec2(px, py), pz, pz,
                                  (MAX_SIZE + MIN_SIZE - pz) * 0.5);
          color += rectColor * rect * pz / MAX_SIZE;
        }

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    // ── Compile ───────────────────────────────────────────────────────────────
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vert = compile(gl.VERTEX_SHADER,   vertSrc);
    const frag = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vert || !frag) return;

    const program = gl.createProgram()!;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // ── Fullscreen quad ───────────────────────────────────────────────────────
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // ── Uniforms ──────────────────────────────────────────────────────────────
    const uRes     = gl.getUniformLocation(program, "u_resolution");
    const uTime    = gl.getUniformLocation(program, "u_time");
    const uQuality = gl.getUniformLocation(program, "u_quality");

    // ── Resize — CRITICAL for mobile smoothness ───────────────────────────────
    // We scale down the internal render resolution on mobile to reduce the
    // number of fragment shader invocations. The canvas CSS size stays 100vw/vh
    // so it looks fine — you just lose a little sharpness nobody notices on a
    // shader like this.
    //
    // Scale factors:
    //   Desktop          → 1.0   (full resolution)
    //   Tablet (< 1024)  → 0.65  (35% fewer pixels)
    //   Mobile (< 768)   → 0.4   (60% fewer pixels — biggest perf win)
    let quality = 1.0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2); // cap DPR at 2
      const w   = window.innerWidth;

      let scale: number;
      if (w < 768) {
        scale   = 0.4;
        quality = 0.5; // also halve particle count in shader
      } else if (w < 1024) {
        scale   = 0.65;
        quality = 0.8;
      } else {
        scale   = 1.0;
        quality = 1.0;
      }

      canvas.width  = Math.floor(w * dpr * scale);
      canvas.height = Math.floor(window.innerHeight * dpr * scale);
      canvas.style.width  = "100vw";
      canvas.style.height = "100vh";
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener("resize", resize, { passive: true });
    resize();

    // ── Frame throttling on mobile ─────────────────────────────────────────────
    // Desktop targets 60 fps (no throttle).
    // Mobile targets 30 fps — halves GPU work with zero visual regression on
    // a slowly-animated background shader.
    let lastFrame    = 0;
    const TARGET_FPS = window.innerWidth < 768 ? 30 : 60;
    const FRAME_MS   = 1000 / TARGET_FPS;

    const render = (now: number) => {
      rafRef.current = requestAnimationFrame(render);

      // Throttle
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;

      const t = (now - startTimeRef.current) * 0.001;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uQuality, quality);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafRef.current = requestAnimationFrame(render);

    // ── Cleanup ───────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div className="absolute inset-0 bg-black">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full"
        style={{ margin: 0, padding: 0, display: "block" }}
      />
    </div>
  );
};

export default CareerBackground;