"use client";

import React, { useRef, useEffect, useState, useLayoutEffect } from "react";
import * as THREE from "three";
import * as POSTPROCESSING from "postprocessing";
import { motion } from "framer-motion";
import {
  ArrowBigDown,
  ArrowDown,
  ArrowDown01,
  ArrowDownCircle,
  ArrowUp,
  ArrowUpCircle,
  Zap,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import { useAppDispatch, useAppSelector } from "@/store/hook";
import { loadingComplete } from "@/store/slices/loadingSlice";

gsap.registerPlugin(ScrollTrigger);

//================================================================================
// --- Start of Distortions.js content (Used for both animations) ---
//================================================================================

const nsin = (val: number): number => Math.sin(val) * 0.5 + 0.5;

const mountainUniforms = {
  uFreq: new THREE.Uniform(new THREE.Vector3(3, 6, 10)),
  uAmp: new THREE.Uniform(new THREE.Vector3(30, 30, 20)),
};

const LongRaceUniforms = {
  // x, y
  uFreq: new THREE.Uniform(new THREE.Vector2(2, 3)),
  uAmp: new THREE.Uniform(new THREE.Vector2(35, 10)),
};

const deepUniforms = {
  // x, y
  uFreq: new THREE.Uniform(new THREE.Vector2(4, 8)),
  uAmp: new THREE.Uniform(new THREE.Vector2(10, 20)),
  uPowY: new THREE.Uniform(new THREE.Vector2(20, 2)),
};

const mountainDistortion = {
  uniforms: mountainUniforms,
  getDistortion: `
    uniform vec3 uAmp;
    uniform vec3 uFreq;
    #define PI 3.14159265358979
    float nsin(float val){ return sin(val) * 0.5+0.5; }
    vec3 getDistortion(float progress){
      float movementProgressFix = 0.02;
      return vec3( 
        cos(progress * PI * uFreq.x + uTime) * uAmp.x - cos(movementProgressFix * PI * uFreq.x + uTime) * uAmp.x,
        nsin(progress * PI * uFreq.y + uTime) * uAmp.y - nsin(movementProgressFix * PI * uFreq.y + uTime) * uAmp.y,
        nsin(progress * PI * uFreq.z + uTime) * uAmp.z - nsin(movementProgressFix * PI * uFreq.z + uTime) * uAmp.z
      );
    }
  `,
  getJS: (progress: number, time: number): THREE.Vector3 => {
    let movementProgressFix = 0.02;
    let uFreq = mountainUniforms.uFreq.value;
    let uAmp = mountainUniforms.uAmp.value;
    let distortion = new THREE.Vector3(
      Math.cos(progress * Math.PI * uFreq.x + time) * uAmp.x -
        Math.cos(movementProgressFix * Math.PI * uFreq.x + time) * uAmp.x,
      nsin(progress * Math.PI * uFreq.y + time) * uAmp.y -
        nsin(movementProgressFix * Math.PI * uFreq.y + time) * uAmp.y,
      nsin(progress * Math.PI * uFreq.z + time) * uAmp.z -
        nsin(movementProgressFix * Math.PI * uFreq.z + time) * uAmp.z
    );
    let lookAtAmp = new THREE.Vector3(2, 2, 2);
    let lookAtOffset = new THREE.Vector3(0, 0, -5);
    return distortion.multiply(lookAtAmp).add(lookAtOffset);
  },
};

const LongRaceDistortion = {
  uniforms: LongRaceUniforms,
  getDistortion: `
    uniform vec2 uFreq;
    uniform vec2 uAmp;
        #define PI 3.14159265358979
        
        vec3 getDistortion(float progress){

            float camProgress = 0.0125;
            return vec3( 
              sin(progress * PI * uFreq.x +uTime) * uAmp.x - sin(camProgress * PI * uFreq.x+uTime ) * uAmp.x,
              sin(progress * PI * uFreq.y +uTime) * uAmp.y - sin(camProgress * PI * uFreq.y+uTime ) * uAmp.y,
              0.
            );
          }
        `,
  getJS: (progress: number, time: number) => {
    let camProgress = 0.0125;

    let uFreq = LongRaceUniforms.uFreq.value;
    let uAmp = LongRaceUniforms.uAmp.value;
    // Uniforms

    let distortion = new THREE.Vector3(
      Math.sin(progress * Math.PI * uFreq.x + time) * uAmp.x -
        Math.sin(camProgress * Math.PI * uFreq.x + time) * uAmp.x,
      Math.sin(progress * Math.PI * uFreq.y + time) * uAmp.y -
        Math.sin(camProgress * Math.PI * uFreq.y + time) * uAmp.y,
      0
    );

    let lookAtAmp = new THREE.Vector3(1, 1, 0);
    let lookAtOffset = new THREE.Vector3(0, 0, -5);
    return distortion.multiply(lookAtAmp).add(lookAtOffset);
  },
};

const deepDistortion = {
  uniforms: deepUniforms,
  getDistortion: `
        uniform vec4 uFreq;
        uniform vec4 uAmp;
        uniform vec2 uPowY;
        float nsin(float val){
        return sin(val) * 0.5+0.5;
        }
    
				#define PI 3.14159265358979
        float getDistortionX(float progress){
            return 
                    (
                        sin(progress * PI * uFreq.x + uTime) * uAmp.x
                    
                    );
        }
        float getDistortionY(float progress){
            return 
                    (
                        pow(abs(progress * uPowY.x),uPowY.y) + sin(progress * PI * uFreq.y + uTime) * uAmp.y
                    );
        }
        vec3 getDistortion(float progress){
            return vec3(
                getDistortionX(progress)-getDistortionX(0.02) ,
                getDistortionY(progress)- getDistortionY(0.02),
                0.
            );
        }
    `,
  getJS: (progress, time) => {
    const uFreq = deepUniforms.uFreq.value;
    const uAmp = deepUniforms.uAmp.value;
    const uPowY = deepUniforms.uPowY.value;

    const getX = (p) => Math.sin(p * Math.PI * uFreq.x + time) * uAmp.x;
    const getY = (p) =>
      Math.pow(p * uPowY.x, uPowY.y) +
      Math.sin(p * Math.PI * uFreq.y + time) * uAmp.y;

    let distortion = new THREE.Vector3(
      getX(progress) - getX(progress + 0.01),
      getY(progress) - getY(progress + 0.01),
      0
    );
    let lookAtAmp = new THREE.Vector3(-2, -4, 0);
    let lookAtOffset = new THREE.Vector3(0, 0, -10);
    return distortion.multiply(lookAtAmp).add(lookAtOffset);
  },
};

//================================================================================
// --- Shader Code (FOG/BLOOM Removed, sharp lights maintained) ---
//================================================================================

const carLightsFragment = `
  varying vec3 vColor;
  varying vec2 vUv; 
  uniform vec2 uFade;
  void main() {
    vec3 color = vec3(vColor);
    float fadeStart = 0.4;
    float maxFade = 0.;
    float alpha = 1.;
    
    alpha = smoothstep(uFade.x, uFade.y, vUv.x);
    gl_FragColor = vec4(color,alpha);
    if (gl_FragColor.a < 0.0001) discard;
  }
`;

const carLightsVertex = `
  attribute vec3 aOffset;
  attribute vec3 aMetrics;
  attribute vec3 aColor;

  uniform float uTravelLength;
  uniform float uTime;
  uniform float uSpeed;

  varying vec2 vUv; 
  varying vec3 vColor; 
  #include <getDistortion_vertex>

  void main() {
    vec3 transformed = position.xyz;
    float radius = aMetrics.r;
    float myLength = aMetrics.g;
    float speed = aMetrics.b;

    transformed.xy *= radius ;
    transformed.z *= myLength;
  
    // Add my length to make sure it loops after the lights hits the end
    transformed.z += myLength-mod( uTime *speed + aOffset.z, uTravelLength);
    transformed.xy += aOffset.xy;


    float progress = abs(transformed.z / uTravelLength);
    transformed.xyz += getDistortion(progress);

    vec4 mvPosition = modelViewMatrix * vec4(transformed,1.);
    gl_Position = projectionMatrix * mvPosition;
    vUv = uv;
    vColor = aColor;
  }`;

const sideSticksVertex = `
  attribute float aOffset;
  attribute vec3 aColor;
  
  attribute vec2 aMetrics;
  
  uniform float uTravelLength;
  uniform float uTime;
  
  varying vec3 vColor;
  mat4 rotationY( in float angle ) {
    return mat4(	cos(angle),		0,		sin(angle),	0,
                    0,		1.0,			 0,	0,
            -sin(angle),	0,		cos(angle),	0,
                0, 		0,				0,	1);
  }
  
  #include <getDistortion_vertex>
  void main(){
    vec3 transformed = position.xyz;
    float width = aMetrics.x;
    float height = aMetrics.y;

    transformed.xy *= vec2(width,height);
    float time = mod(uTime  * 60. *2. + aOffset , uTravelLength);

    transformed = (rotationY(3.14/2.) * vec4(transformed,1.)).xyz;

    transformed.z +=  - uTravelLength + time;

    float progress = abs(transformed.z / uTravelLength);
    transformed.xyz += getDistortion(progress);

    transformed.y += height /2.;
    transformed.x += -width/2.;
    vec4 mvPosition = modelViewMatrix * vec4(transformed,1.);
    gl_Position = projectionMatrix * mvPosition;
    vColor = aColor;
  }
`;

const sideSticksFragment = `
  varying vec3 vColor;
  void main(){
    vec3 color = vec3(vColor);
    gl_FragColor = vec4(color,1.);
  }
`;

const roadBaseFragment = `
    varying vec2 vUv; 
    uniform vec3 uColor;
    uniform float uTime;
    #include <roadMarkings_vars>
    void main() {
        vec2 uv = vUv;
        vec3 color = vec3(uColor);
        
        #include <roadMarkings_fragment>

        gl_FragColor = vec4(color,1.);
    }
`;

const islandFragment = roadBaseFragment
  .replace("#include <roadMarkings_fragment>", "")
  .replace("#include <roadMarkings_vars>", "");

const roadMarkings_vars = `
    uniform float uLanes;
    uniform vec3 uBrokenLinesColor;
    uniform vec3 uShoulderLinesColor;
    uniform float uShoulderLinesWidthPercentage;
    uniform float uBrokenLinesWidthPercentage;
    uniform float uBrokenLinesLengthPercentage;
    highp float random(vec2 co)
    {
        highp float a = 12.9898;
        highp float b = 78.233;
        highp float c = 43758.5453;
        highp float dt= dot(co.xy ,vec2(a,b));
        highp float sn= mod(dt,3.14);
        return fract(sin(sn) * c);
    }
`;

const roadMarkings_fragment = `
        uv.y = mod(uv.y + uTime * 0.1,1.);
        float brokenLineWidth = 1. / uLanes * uBrokenLinesWidthPercentage;
        // How much % of the lane's space is empty
        float laneEmptySpace = 1. - uBrokenLinesLengthPercentage;

        // Horizontal * vertical offset
        float brokenLines = step(1.-brokenLineWidth * uLanes,fract(uv.x * uLanes)) * step(laneEmptySpace, fract(uv.y * 100.)) ;
        // Remove right-hand lines on the right-most lane
        brokenLines *= step(uv.x * uLanes,uLanes-1.);
        color = mix(color, uBrokenLinesColor, brokenLines);


        float shoulderLinesWidth = 1. / uLanes * uShoulderLinesWidthPercentage;
        float shoulderLines = step(1.-shoulderLinesWidth, uv.x) + step(uv.x, shoulderLinesWidth);
        color = mix(color, uBrokenLinesColor, shoulderLines);

        vec2 noiseFreq = vec2(4., 7000.);
        float roadNoise = random( floor(uv * noiseFreq)/noiseFreq ) * 0.02 - 0.01; 
        // color += roadNoise; // REMOVED roadNoise to ensure pitch black road
`;

const roadFragment = roadBaseFragment
  .replace("#include <roadMarkings_fragment>", roadMarkings_fragment)
  .replace("#include <roadMarkings_vars>", roadMarkings_vars);

const roadVertex = `
  uniform float uTime;
  uniform float uTravelLength;
  
  varying vec2 vUv; 
  #include <getDistortion_vertex>
  void main() {
    vec3 transformed = position.xyz;
  
    vec3 distortion  = getDistortion((transformed.y + uTravelLength / 2.) / uTravelLength);
    transformed.x += distortion.x;
    transformed.z += distortion.y;
    transformed.y += -1.*distortion.z;  
    
    vec4 mvPosition = modelViewMatrix * vec4(transformed,1.);
    gl_Position = projectionMatrix * mvPosition;
    vUv = uv;
  }`;

// --- Interfaces ---

interface DistortionOptions {
  uniforms: { [key: string]: THREE.IUniform };
  getDistortion: string;
  getJS?: (progress: number, time: number) => THREE.Vector3;
}

interface ColorOptions {
  roadColor: number;
  islandColor: number;
  background: number;
  shoulderLines: number;
  brokenLines: number;
  leftCars: (number | string)[];
  rightCars: (number | string)[];
  sticks: number | string;
}

interface AppOptions {
  distortion: DistortionOptions;
  length: number;
  roadWidth: number;
  islandWidth: number;
  lanesPerRoad: number;
  fov: number;
  fovSpeedUp: number;
  speedUp: number;
  carLightsFade: number;
  totalSideLightSticks: number;
  lightPairsPerRoadWay: number;
  shoulderLinesWidthPercentage: number;
  brokenLinesWidthPercentage: number;
  brokenLinesLengthPercentage: number;
  lightStickWidth: number[];
  lightStickHeight: number[];
  movingAwaySpeed: number[];
  movingCloserSpeed: number[];
  carLightsLength: number[];
  carLightsRadius: number[];
  carWidthPercentage: number[];
  carShiftX: number[];
  carFloorSeparation: number[];
  colors: ColorOptions;
}

interface AppContext {
  scene: THREE.Scene;
  fogUniforms: { [key: string]: THREE.IUniform };
}

// --- Helper Functions ---
const random = (base: number | number[]): number => {
  if (Array.isArray(base)) return Math.random() * (base[1] - base[0]) + base[0];
  return Math.random() * base;
};

const pickRandom = (arr: any[] | any): any => {
  if (Array.isArray(arr)) return arr[Math.floor(Math.random() * arr.length)];
  return arr;
};

function lerp(
  current: number,
  target: number,
  speed = 0.1,
  limit = 0.001
): number {
  let change = (target - current) * speed;
  if (Math.abs(change) < limit) {
    change = target - current;
  }
  return change;
}

function resizeRendererToDisplaySize(
  renderer: THREE.WebGLRenderer,
  setSize: (w: number, h: number, style: boolean) => void
): boolean {
  const canvas = renderer.domElement;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const needResize = canvas.width !== width || canvas.height !== height;
  if (needResize) {
    setSize(width, height, false);
  }
  return needResize;
}

// --- Helper Classes (CarLights, LightsSticks, Road remain the same) ---

class CarLights {
  webgl: AppContext;
  options: AppOptions;
  colors: (string | number)[];
  speed: number[];
  fade: THREE.Vector2;
  mesh!: THREE.Mesh;

  constructor(
    webgl: AppContext,
    options: AppOptions,
    colors: (string | number)[],
    speed: number[],
    fade: THREE.Vector2
  ) {
    this.webgl = webgl;
    this.options = options;
    this.colors = colors;
    this.speed = speed;
    this.fade = fade;
  }

  init() {
    const options = this.options;
    let curve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -1)
    );
    let geometry = new THREE.TubeGeometry(curve, 44, 1, 8, false);

    let instanced = new THREE.InstancedBufferGeometry();
    instanced.index = geometry.index;
    instanced.setAttribute("position", geometry.attributes.position);
    instanced.setAttribute("normal", geometry.attributes.normal);
    instanced.setAttribute("uv", geometry.attributes.uv);

    instanced.instanceCount = options.lightPairsPerRoadWay * 2;

    let laneWidth = options.roadWidth / options.lanesPerRoad;

    let aOffset: number[] = [];
    let aMetrics: number[] = [];
    let aColor: number[] = [];

    let colors = this.colors;
    let colorArray: THREE.Color[];
    if (Array.isArray(colors)) {
      colorArray = colors.map((c) => new THREE.Color(c));
    } else {
      colorArray = [new THREE.Color(colors)];
    }

    for (let i = 0; i < options.lightPairsPerRoadWay; i++) {
      let radius = random(options.carLightsRadius);
      let length = random(options.carLightsLength);
      let speed = random(this.speed);

      let carLane = i % options.lanesPerRoad;
      let laneX = carLane * laneWidth - options.roadWidth / 2 + laneWidth / 2;

      let carWidth = random(options.carWidthPercentage) * laneWidth;
      let carShiftX = random(options.carShiftX) * laneWidth;
      laneX += carShiftX;

      let offsetY = random(options.carFloorSeparation) + radius * 1.3;
      let offsetZ = -random(options.length);

      aOffset.push(laneX - carWidth / 2, offsetY, offsetZ);
      aOffset.push(laneX + carWidth / 2, offsetY, offsetZ);

      aMetrics.push(radius, length, speed);
      aMetrics.push(radius, length, speed);

      let color = pickRandom(colorArray) as THREE.Color;
      aColor.push(color.r, color.g, color.b);
      aColor.push(color.r, color.g, color.b);
    }

    instanced.setAttribute(
      "aOffset",
      new THREE.InstancedBufferAttribute(new Float32Array(aOffset), 3, false)
    );
    instanced.setAttribute(
      "aMetrics",
      new THREE.InstancedBufferAttribute(new Float32Array(aMetrics), 3, false)
    );
    instanced.setAttribute(
      "aColor",
      new THREE.InstancedBufferAttribute(new Float32Array(aColor), 3, false)
    );

    let material = new THREE.ShaderMaterial({
      fragmentShader: carLightsFragment,
      vertexShader: carLightsVertex,
      transparent: true,
      uniforms: Object.assign(
        {
          uTime: new THREE.Uniform(0),
          uTravelLength: new THREE.Uniform(options.length),
          uFade: new THREE.Uniform(this.fade),
        },
        this.webgl.fogUniforms,
        options.distortion.uniforms
      ),
    });

    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <getDistortion_vertex>",
        options.distortion.getDistortion
      );
    };

    let mesh = new THREE.Mesh(instanced, material);
    mesh.frustumCulled = false;
    this.webgl.scene.add(mesh);
    this.mesh = mesh;
  }

  update(time: number, currentOptions: AppOptions, color: THREE.Color) {
    const material = this.mesh.material as THREE.ShaderMaterial;
    material.uniforms.uTime.value = time;

    // Update distortion uniforms/shader code
    Object.assign(material.uniforms, currentOptions.distortion.uniforms);
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <getDistortion_vertex>",
        currentOptions.distortion.getDistortion
      );
    };
    material.needsUpdate = true;

    // Update the mesh position based on road width and lanes
    const newRoadWidth = currentOptions.roadWidth;
    const roadOffset = newRoadWidth / 2 + currentOptions.islandWidth / 2;
    const sign = this.speed[0] > 0 ? -1 : 1; // Left or Right car lights
    this.mesh.position.setX(sign * roadOffset);
  }
}

class LightsSticks {
  webgl: AppContext;
  options: AppOptions;
  mesh!: THREE.Mesh;

  constructor(webgl: AppContext, options: AppOptions) {
    this.webgl = webgl;
    this.options = options;
  }

  init() {
    const options = this.options;
    const geometry = new THREE.PlaneGeometry(1, 1);

    let instanced = new THREE.InstancedBufferGeometry();
    instanced.index = geometry.index;
    instanced.setAttribute("position", geometry.attributes.position);
    instanced.setAttribute("normal", geometry.attributes.normal);
    instanced.setAttribute("uv", geometry.attributes.uv);

    let totalSticks = options.totalSideLightSticks;
    instanced.instanceCount = totalSticks;

    let stickoffset = options.length / (totalSticks - 1);
    const aOffset: number[] = [];
    const aColor: number[] = [];
    const aMetrics: number[] = [];

    let colors = options.colors.sticks;
    let colorArray: THREE.Color[];
    if (Array.isArray(colors)) {
      colorArray = colors.map((c) => new THREE.Color(c));
    } else {
      colorArray = [new THREE.Color(colors)];
    }

    for (let i = 0; i < totalSticks; i++) {
      let width = random(options.lightStickWidth);
      let height = random(options.lightStickHeight);
      aOffset.push((i - 1) * stickoffset * 2 + stickoffset * Math.random());

      let color = pickRandom(colorArray) as THREE.Color;
      aColor.push(color.r, color.g, color.b);

      aMetrics.push(width, height);
    }

    instanced.setAttribute(
      "aOffset",
      new THREE.InstancedBufferAttribute(new Float32Array(aOffset), 1, false)
    );
    instanced.setAttribute(
      "aColor",
      new THREE.InstancedBufferAttribute(new Float32Array(aColor), 3, false)
    );
    instanced.setAttribute(
      "aMetrics",
      new THREE.InstancedBufferAttribute(new Float32Array(aMetrics), 2, false)
    );

    const material = new THREE.ShaderMaterial({
      fragmentShader: sideSticksFragment,
      vertexShader: sideSticksVertex,
      side: THREE.DoubleSide,
      uniforms: Object.assign(
        {
          uTravelLength: new THREE.Uniform(options.length),
          uTime: new THREE.Uniform(0),
        },
        this.webgl.fogUniforms,
        options.distortion.uniforms
      ),
    });

    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <getDistortion_vertex>",
        options.distortion.getDistortion
      );
    };

    const mesh = new THREE.Mesh(instanced, material);
    mesh.frustumCulled = false;
    this.webgl.scene.add(mesh);
    this.mesh = mesh;
  }

  update(time: number, currentOptions: AppOptions) {
    const material = this.mesh.material as THREE.ShaderMaterial;
    material.uniforms.uTime.value = time;

    // Update mesh position based on road width
    this.mesh.position.setX(
      -(currentOptions.roadWidth + currentOptions.islandWidth / 2)
    );

    // Update distortion uniforms/shader code
    Object.assign(material.uniforms, currentOptions.distortion.uniforms);
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <getDistortion_vertex>",
        currentOptions.distortion.getDistortion
      );
    };
    material.needsUpdate = true;
  }
}

class Road {
  webgl: AppContext;
  options: AppOptions;
  uTime: THREE.IUniform;
  leftRoadWay!: THREE.Mesh;
  rightRoadWay!: THREE.Mesh;
  island!: THREE.Mesh;
  roadMaterial!: THREE.ShaderMaterial;
  islandMaterial!: THREE.ShaderMaterial;

  constructor(webgl: AppContext, options: AppOptions) {
    this.webgl = webgl;
    this.options = options;
    this.uTime = new THREE.Uniform(0);
  }

  createPlane(side: number, width: number, isRoad: boolean) {
    const options = this.options;
    const geometry = new THREE.PlaneGeometry(
      isRoad ? options.roadWidth : options.islandWidth,
      options.length,
      20,
      100
    );

    let uniforms: { [key: string]: THREE.IUniform } = {
      uTravelLength: new THREE.Uniform(options.length),
      uColor: new THREE.Uniform(
        new THREE.Color(
          isRoad ? options.colors.roadColor : options.colors.islandColor
        )
      ),
      uTime: this.uTime,
    };

    if (isRoad) {
      uniforms = Object.assign(uniforms, {
        uLanes: new THREE.Uniform(options.lanesPerRoad),
        uBrokenLinesColor: new THREE.Uniform(
          new THREE.Color(options.colors.brokenLines)
        ),
        uShoulderLinesColor: new THREE.Uniform(
          new THREE.Color(options.colors.shoulderLines)
        ),
        uShoulderLinesWidthPercentage: new THREE.Uniform(
          options.shoulderLinesWidthPercentage
        ),
        uBrokenLinesLengthPercentage: new THREE.Uniform(
          options.brokenLinesLengthPercentage
        ),
        uBrokenLinesWidthPercentage: new THREE.Uniform(
          options.brokenLinesWidthPercentage
        ),
      });
    }

    const material = new THREE.ShaderMaterial({
      fragmentShader: isRoad ? roadFragment : islandFragment,
      vertexShader: roadVertex,
      side: THREE.DoubleSide,
      uniforms: Object.assign(
        uniforms,
        this.webgl.fogUniforms,
        options.distortion.uniforms
      ),
    });

    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <getDistortion_vertex>",
        options.distortion.getDistortion
      );
    };

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.z = -options.length / 2;
    mesh.position.x += (options.islandWidth / 2 + options.roadWidth / 2) * side;
    this.webgl.scene.add(mesh);

    return { mesh, material };
  }

  init() {
    const { mesh: leftRoad, material: leftMat } = this.createPlane(
      -1,
      this.options.roadWidth,
      true
    );
    this.leftRoadWay = leftRoad;
    this.roadMaterial = leftMat; // Store one road material for color updates

    const { mesh: rightRoad } = this.createPlane(
      1,
      this.options.roadWidth,
      true
    );
    this.rightRoadWay = rightRoad;

    const { mesh: island, material: islandMat } = this.createPlane(
      0,
      this.options.islandWidth,
      false
    );
    this.island = island;
    this.islandMaterial = islandMat; // Store island material for color updates
  }

  update(
    time: number,
    currentOptions: AppOptions,
    roadColor: THREE.Color,
    brokenLinesColor: THREE.Color,
    islandColor: THREE.Color
  ) {
    this.uTime.value = time;

    // Update road dimensions for geometry/position interpolation
    const islandOffset =
      currentOptions.islandWidth / 2 + currentOptions.roadWidth / 2;

    this.leftRoadWay.position.x = -islandOffset;
    this.rightRoadWay.position.x = islandOffset;

    // Update Colors
    this.roadMaterial.uniforms.uColor.value.copy(roadColor);
    this.roadMaterial.uniforms.uBrokenLinesColor.value.copy(brokenLinesColor);
    this.roadMaterial.uniforms.uShoulderLinesColor.value.copy(brokenLinesColor); // Assuming shoulder and broken lines are the same lerped color
    this.islandMaterial.uniforms.uColor.value.copy(islandColor);

    // Update Distortion
    const materials = [
      this.leftRoadWay.material,
      this.rightRoadWay.material,
      this.island.material,
    ] as THREE.ShaderMaterial[];

    materials.forEach((material) => {
      Object.assign(material.uniforms, currentOptions.distortion.uniforms);
      material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace(
          "#include <getDistortion_vertex>",
          currentOptions.distortion.getDistortion
        );
      };
      material.needsUpdate = true;
    });
  }
}

//================================================================================
// --- Component Configuration ---
//================================================================================

const OPTIONS_3 = {
  distortion: deepDistortion,

  length: 400,
  roadWidth: 9,
  islandWidth: 2,
  lanesPerRoad: 3,

  fov: 90,
  fovSpeedUp: 150,
  speedUp: 2,
  carLightsFade: 0.4,

  totalSideLightSticks: 50,
  lightPairsPerRoadWay: 50,

  // Percentage of the lane's width
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,

  /*** These ones have to be arrays of [min,max].  ***/
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],

  movingAwaySpeed: [60, 80],
  movingCloserSpeed: [-120, -160],

  /****  Anything below can be either a number or an array of [min,max] ****/

  // Length of the lights. Best to be less than total length
  carLightsLength: [400 * 0.05, 400 * 0.15],
  // Radius of the tubes
  carLightsRadius: [0.05, 0.14],
  // Width is percentage of a lane. Numbers from 0 to 1
  carWidthPercentage: [0.3, 0.5],
  // How drunk the driver is.
  // carWidthPercentage's max + carShiftX's max -> Cannot go over 1.
  // Or cars start going into other lanes
  carShiftX: [-0.2, 0.2],
  // Self Explanatory
  carFloorSeparation: [0.05, 1],

  colors: {
    roadColor: 0x080808,
    islandColor: 0x0a0a0a,
    background: 0x000000,
    shoulderLines: 0x131318,
    brokenLines: 0x131318,
    /***  Only these colors can be an array ***/
    leftCars: [0xe2173c, 0x841010, 0xf23d3d],
    rightCars: [0xffffff, 0x7686bf, 0x1338b5],
    sticks: 0xdce0ee,
  },
};
const ROAD_COLORS_3 = {
  road: new THREE.Color(OPTIONS_3.colors.roadColor),
  broken: new THREE.Color(OPTIONS_3.colors.brokenLines),
  island: new THREE.Color(OPTIONS_3.colors.islandColor),
};

const TARGET_COLORS = {
  road: new THREE.Color(),
  broken: new THREE.Color(),
  island: new THREE.Color(),
};

export default function BackgroundPhone() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  //loading state
  const dispatch = useAppDispatch();

  const appState = useRef<{
    renderer?: THREE.WebGLRenderer;
    composer?: POSTPROCESSING.EffectComposer;
    camera?: THREE.PerspectiveCamera;
    scene?: THREE.Scene;
    clock?: THREE.Clock;

    // Scene Objects
    road?: Road;
    leftCarLights?: CarLights;
    rightCarLights?: CarLights;
    leftSticks?: LightsSticks;

    // Options/Scroll State
    optionsTarget: AppOptions;
    currentOptions: AppOptions;
    optionsLerpProgress: number; // 0 for Option 1, 1 for Option 2

    disposed: boolean;
    animationFrameId?: number;

    fogUniforms?: { [key: string]: THREE.IUniform };
    assets: { [key: string]: any };

    fovTarget: number;
    speedUpTarget: number;
    speedUp: number;
    timeOffset: number;

    onMouseDown: (ev: MouseEvent) => void;
    onMouseUp: (ev: MouseEvent) => void;
    onScroll: () => void;
    setSize: (w: number, h: number, style: boolean) => void;
    tick: () => void;
  } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const scrollContainer = scrollContainerRef.current;

    // --- 1. Initialize AppState ---
    const state: NonNullable<typeof appState.current> = {
      currentOptions: JSON.parse(JSON.stringify(OPTIONS_3)), // Start with a copy of Option 1
      optionsTarget: OPTIONS_3,
      optionsLerpProgress: 0,
      disposed: false,
      assets: {},
      fovTarget: OPTIONS_3.fov,
      speedUpTarget: 0,
      speedUp: 0,
      timeOffset: 0,
      fogUniforms: {},

      onMouseDown: () => {},
      onMouseUp: () => {},
      onScroll: () => {},
      setSize: () => {},
      tick: () => {},
    };
    appState.current = state;

    // Init ThreeJS Basics
    state.renderer = new THREE.WebGLRenderer({ antialias: false });
    state.renderer.setSize(
      container.offsetWidth,
      container.offsetHeight,
      false
    );
    state.renderer.setPixelRatio(window.devicePixelRatio);
    state.composer = new POSTPROCESSING.EffectComposer(state.renderer);
    container.append(state.renderer.domElement);

    state.camera = new THREE.PerspectiveCamera(
      state.currentOptions.fov,
      container.offsetWidth / container.offsetHeight,
      0.1,
      10000
    );
    state.camera.position.z = -5;
    state.camera.position.y = 8;
    state.camera.position.x = 0;
    state.scene = new THREE.Scene();

    state.scene.background = new THREE.Color(
      state.currentOptions.colors.background
    );

    state.clock = new THREE.Clock();

    const appContext: AppContext = {
      scene: state.scene,
      fogUniforms: state.fogUniforms!,
    };

    // --- 2. Define Methods ---

    const initPasses = () => {
      if (
        !state.composer ||
        !state.scene ||
        !state.camera ||
        !state.assets.smaa
      )
        return;

      const renderPass = new POSTPROCESSING.RenderPass(
        state.scene,
        state.camera
      );
      const smaaEffect = new POSTPROCESSING.SMAAEffect({
        preset: POSTPROCESSING.SMAAPreset.MEDIUM,
      });

      const smaaPass = new POSTPROCESSING.EffectPass(state.camera, smaaEffect);
      renderPass.renderToScreen = false;
      smaaPass.renderToScreen = true;
      state.composer.addPass(renderPass);
      state.composer.addPass(smaaPass);
    };

    const loadAssets = () => {
      const assets = state.assets;
      return new Promise<void>((resolve) => {
        const manager = new THREE.LoadingManager(() => resolve());

        const searchImage = new Image();
        const areaImage = new Image();
        assets.smaa = {};
        searchImage.addEventListener("load", function () {
          assets.smaa.search = this;
          manager.itemEnd("smaa-search");
        });

        areaImage.addEventListener("load", function () {
          assets.smaa.area = this;
          manager.itemEnd("smaa-area");
        });
        manager.itemStart("smaa-search");
        manager.itemStart("smaa-area");

        searchImage.src = POSTPROCESSING.SMAAEffect.searchImageDataURL;
        areaImage.src = POSTPROCESSING.SMAAEffect.areaImageDataURL;
      });
    };

    const update = (delta: number) => {
      if (!state.camera || !state.clock) return;

      const lerpSpeed = 0.1 * delta * 60; // Smoothness factor

      // ----------------------------------------------------
      // A. Interpolate Options
      // ----------------------------------------------------
      const targetOptions = state.optionsTarget;
      let currentOptions = state.currentOptions;

      // Interpolate main parameters
      currentOptions.roadWidth += lerp(
        currentOptions.roadWidth,
        targetOptions.roadWidth,
        lerpSpeed
      );
      currentOptions.islandWidth += lerp(
        currentOptions.islandWidth,
        targetOptions.islandWidth,
        lerpSpeed
      );

      // Interpolate speed/fov targets (which are separate for user interaction)
      state.fovTarget =
        state.speedUpTarget > 0
          ? currentOptions.fovSpeedUp
          : currentOptions.fov;
      currentOptions.fov += lerp(
        currentOptions.fov,
        targetOptions.fov,
        lerpSpeed
      );
      currentOptions.fovSpeedUp += lerp(
        currentOptions.fovSpeedUp,
        targetOptions.fovSpeedUp,
        lerpSpeed
      );
      currentOptions.speedUp += lerp(
        currentOptions.speedUp,
        targetOptions.speedUp,
        lerpSpeed
      );

      // Interpolate Colors
      const t = state.optionsLerpProgress;

      TARGET_COLORS.road.copy(ROAD_COLORS_3.road).lerp(ROAD_COLORS_3.road, t);
      TARGET_COLORS.broken
        .copy(ROAD_COLORS_3.broken)
        .lerp(ROAD_COLORS_3.broken, t);
      TARGET_COLORS.island
        .copy(ROAD_COLORS_3.island)
        .lerp(ROAD_COLORS_3.island, t);

      // Switch the Distortion Object (since we can't lerp the shader code)
      if (state.optionsLerpProgress > 0.5) {
        state.currentOptions.distortion = OPTIONS_3.distortion;
      }

      // ----------------------------------------------------
      // B. Update Animation Time and Speed
      // ----------------------------------------------------

      let speedLerpPercentage = Math.exp(-(-60 * Math.log2(1 - 0.1)) * delta);
      state.speedUpTarget =
        state.speedUpTarget > 0 ? currentOptions.speedUp : 0;
      state.speedUp += lerp(
        state.speedUp,
        state.speedUpTarget,
        speedLerpPercentage,
        0.00001
      );
      state.timeOffset += state.speedUp * delta;

      let time = state.clock!.elapsedTime + state.timeOffset;

      // --- Update Scene Objects ---
      state.road!.update(
        time,
        currentOptions,
        TARGET_COLORS.road,
        TARGET_COLORS.broken,
        TARGET_COLORS.island
      );
      state.rightCarLights!.update(
        time,
        currentOptions,
        new THREE.Color(0xffffff)
      ); // Color update for lights is complex, so we pass a dummy color
      state.leftCarLights!.update(
        time,
        currentOptions,
        new THREE.Color(0xffffff)
      );
      state.leftSticks!.update(time, currentOptions);

      // --- C. Camera Update Logic ---
      let updateCamera = false;
      let fovChange = lerp(
        state.camera.fov,
        state.fovTarget,
        speedLerpPercentage
      );
      if (fovChange !== 0) {
        state.camera.fov += fovChange * delta * 6;
        updateCamera = true;
      }

      if (currentOptions.distortion.getJS) {
        // Use the lookAt method for distortion-based camera movement
        const distortion = currentOptions.distortion.getJS(0.025, time);

        state.camera.lookAt(
          new THREE.Vector3(
            state.camera.position.x + distortion.x,
            state.camera.position.y + distortion.y,
            state.camera.position.z + distortion.z
          )
        );
        updateCamera = true;
      }
      if (updateCamera) {
        state.camera.updateProjectionMatrix();
      }
    };

    const render = (delta: number) => {
      state.composer!.render(delta);
    };

    state.tick = () => {
      if (state.disposed || !appState.current) return;
      if (resizeRendererToDisplaySize(state.renderer!, state.setSize)) {
        const canvas = state.renderer!.domElement;
        state.camera!.aspect = canvas.clientWidth / canvas.clientHeight;
        state.camera!.updateProjectionMatrix();
      }
      const delta = state.clock!.getDelta();
      render(delta);
      update(delta);
      state.animationFrameId = requestAnimationFrame(state.tick);
    };

    state.setSize = (width: number, height: number, updateStyles: boolean) => {
      state.composer!.setSize(width, height, updateStyles);
    };

    const onMouseDownGeneral = (ev: MouseEvent) => {
      // Use the *interpolated* speed/fov targets
      state.fovTarget = state.currentOptions.fovSpeedUp;
      state.speedUpTarget = state.currentOptions.speedUp;
    };

    const onMouseUpGeneral = (ev: MouseEvent) => {
      state.fovTarget = state.currentOptions.fov;
      state.speedUpTarget = 0;
    };

    const onScrollHandler = () => {
      if (!scrollContainer) return;

      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const totalScrollHeight = scrollContainer.scrollHeight;

      // Calculate progress from 0 (top) to 1 (bottom) across the two main sections (each 200vh tall)
      // Section 1 is 0-200vh, Section 2 is 200vh-400vh (i.e. total height is 400vh)
      const scrollMax = totalScrollHeight - windowHeight;
      let progress = scrollY / scrollMax;

      // Clamp progress to 0-1
      progress = Math.max(0, Math.min(1, progress));

      state.optionsLerpProgress = progress;

      // Set target options based on scroll
      if (progress < 0.5) {
        state.optionsTarget = OPTIONS_3;
      }
    };

    state.onMouseDown = onMouseDownGeneral;
    state.onMouseUp = onMouseUpGeneral;
    state.onScroll = onScrollHandler;

    const init = () => {
      initPasses();

      // --- Single Scene Init ---
      state.road = new Road(appContext, state.currentOptions);
      state.leftCarLights = new CarLights(
        appContext,
        state.currentOptions,
        state.currentOptions.colors.leftCars,
        state.currentOptions.movingAwaySpeed,
        new THREE.Vector2(0, 1 - state.currentOptions.carLightsFade)
      );
      state.rightCarLights = new CarLights(
        appContext,
        state.currentOptions,
        state.currentOptions.colors.rightCars,
        state.currentOptions.movingCloserSpeed,
        new THREE.Vector2(1, 0 + state.currentOptions.carLightsFade)
      );
      state.leftSticks = new LightsSticks(appContext, state.currentOptions);

      state.road.init();
      state.leftCarLights.init();
      state.rightCarLights.init();
      state.leftSticks.init();

      // Initial positioning
      state.leftCarLights.mesh.position.setX(
        -state.currentOptions.roadWidth / 2 -
          state.currentOptions.islandWidth / 2
      );
      state.rightCarLights.mesh.position.setX(
        state.currentOptions.roadWidth / 2 +
          state.currentOptions.islandWidth / 2
      );
      state.leftSticks.mesh.position.setX(
        -(state.currentOptions.roadWidth + state.currentOptions.islandWidth / 2)
      );

      // Add event listeners
      window.addEventListener("mousedown", state.onMouseDown);
      window.addEventListener("mouseup", state.onMouseUp);
      window.addEventListener("mouseout", state.onMouseUp);
      window.addEventListener("scroll", state.onScroll);

      state.tick();

      setTimeout(() => {
        dispatch(loadingComplete());
      }, 1000);
    };

    // --- 3. Start the app ---
    loadAssets().then(init);

    // --- 4. Return cleanup function ---
    return () => {
      if (appState.current) {
        appState.current.disposed = true;
      }
      if (state.animationFrameId) {
        cancelAnimationFrame(state.animationFrameId);
      }

      window.removeEventListener("mousedown", state.onMouseDown);
      window.removeEventListener("mouseup", state.onMouseUp);
      window.removeEventListener("mouseout", state.onMouseUp);
      window.removeEventListener("scroll", state.onScroll);

      try {
        state.composer?.dispose();
        state.renderer?.dispose();
        if (state.scene) {
          state.scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry?.dispose();
              if (Array.isArray(object.material)) {
                object.material.forEach((material) => material.dispose());
              } else {
                object.material?.dispose();
              }
            }
          });
        }

        if (container && state.renderer) {
          container.removeChild(state.renderer.domElement);
        }
      } catch (e) {
        console.error("Error during cleanup:", e);
      }

      appState.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none"
    />
  );
}
