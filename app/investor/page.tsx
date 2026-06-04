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
import { useRouter } from "next/navigation";
import Image from "next/image";
import CalendlyPopupButton from "@/components/schedule/CalendlyPopupButton";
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

const OPTIONS_1: AppOptions = {
  distortion: LongRaceDistortion, // Animation Option 1
  length: 400,
  roadWidth: 10,
  islandWidth: 5,
  lanesPerRoad: 2,
  fov: 90,
  fovSpeedUp: 150,
  speedUp: 3, // Fast
  carLightsFade: 0.4,
  totalSideLightSticks: 50,
  lightPairsPerRoadWay: 70,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],
  movingAwaySpeed: [60, 80],
  movingCloserSpeed: [-120, -160],
  carLightsLength: [400 * 0.05, 400 * 0.15],
  carLightsRadius: [0.05, 0.14],
  carWidthPercentage: [0.3, 0.5],
  carShiftX: [-0.2, 0.2],
  carFloorSeparation: [0.05, 1],
  colors: {
    roadColor: 0x000000, // PITCH BLACK
    islandColor: 0x000000, // PITCH BLACK
    background: 0x000000,
    shoulderLines: 0x000000, // PITCH BLACK
    brokenLines: 0x000000, // PITCH BLACK

    leftCars: [0x024873, 0x106fd1, 0x042c71], // Reds
    rightCars: [0x24ac71, 0x21bfaf, 0x53c2c6], // Blues
    sticks: 0xa4e3e6,
  },
};

const OPTIONS_2: AppOptions = {
  distortion: mountainDistortion, // Animation Option 2
  length: 400,
  roadWidth: 14, // Wider Road
  islandWidth: 6,
  lanesPerRoad: 2,
  fov: 75, // Lower FOV
  fovSpeedUp: 90,
  speedUp: 1, // Slower
  carLightsFade: 0.4,
  totalSideLightSticks: 50,
  lightPairsPerRoadWay: 70,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],
  movingAwaySpeed: [30, 44],
  movingCloserSpeed: [-60, -80],
  carLightsLength: [400 * 0.05, 400 * 0.15],
  carLightsRadius: [0.05, 0.14],
  carWidthPercentage: [0.3, 0.5],
  carShiftX: [-0.2, 0.2],
  carFloorSeparation: [0.05, 1],
  colors: {
    roadColor: 0x000000, // PITCH BLACK
    islandColor: 0x000000, // PITCH BLACK
    background: 0x000000,
    shoulderLines: 0x000000, // PITCH BLACK
    brokenLines: 0x000000, // PITCH BLACK
    leftCars: [0x4dff00, 0x76ff00], // Greens
    rightCars: [0xffe600, 0xffc300], // Yellows
    sticks: 0x4dff00,
  },
};

const ROAD_COLORS_1 = {
  road: new THREE.Color(OPTIONS_1.colors.roadColor),
  broken: new THREE.Color(OPTIONS_1.colors.brokenLines),
  island: new THREE.Color(OPTIONS_1.colors.islandColor),
};

const ROAD_COLORS_2 = {
  road: new THREE.Color(OPTIONS_2.colors.roadColor),
  broken: new THREE.Color(OPTIONS_2.colors.brokenLines),
  island: new THREE.Color(OPTIONS_2.colors.islandColor),
};

const TARGET_COLORS = {
  road: new THREE.Color(),
  broken: new THREE.Color(),
  island: new THREE.Color(),
};

const InfiniteLights: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
      currentOptions: JSON.parse(JSON.stringify(OPTIONS_1)), // Start with a copy of Option 1
      optionsTarget: OPTIONS_1,
      optionsLerpProgress: 0,
      disposed: false,
      assets: {},
      fovTarget: OPTIONS_1.fov,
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

        const searchImage = document.createElement("img") as HTMLImageElement;
        const areaImage = document.createElement("img") as HTMLImageElement;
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

      TARGET_COLORS.road.lerpColors(ROAD_COLORS_1.road, ROAD_COLORS_2.road, t);
      TARGET_COLORS.broken.lerpColors(
        ROAD_COLORS_1.broken,
        ROAD_COLORS_2.broken,
        t
      );
      TARGET_COLORS.island.lerpColors(
        ROAD_COLORS_1.island,
        ROAD_COLORS_2.island,
        t
      );

      // Switch the Distortion Object (since we can't lerp the shader code)
      if (state.optionsLerpProgress > 0.5) {
        state.currentOptions.distortion = OPTIONS_2.distortion;
      } else {
        state.currentOptions.distortion = OPTIONS_1.distortion;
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
        state.optionsTarget = OPTIONS_1;
      } else {
        state.optionsTarget = OPTIONS_2;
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

  // --- 1. Image Carousel Logic ---
  const images = [
    "/assets/investor/screen.png",
    "/assets/investor/screen-1.png",
    "/assets/investor/screen-2.png",
  ];
  // positions maps the visual slot (0=Left, 1=Center, 2=Right) to the image index (0, 1, 2)
  const [positions, setPositions] = useState([0, 1, 2]);

  // Rotate images in a loop: [L, C, R] -> [R, L, C] (Image that was Right moves to Left slot)
  useEffect(() => {
    const interval = setInterval(() => {
      // Logic: Image from Right slot (index 2) moves to Left slot (index 0)
      // Image from Left slot (index 0) moves to Center slot (index 1)
      // Image from Center slot (index 1) moves to Right slot (index 2)
      // The image indices shift: [0, 1, 2] -> [2, 0, 1]
      setPositions((prev) => [prev[2], prev[0], prev[1]]);
    }, 3000); // 3-second delay
    return () => clearInterval(interval);
  }, []);

  // Define the visual style for each slot (Left, Center, Right)
  //  Using 'vw' (viewport width) for x-position to make it responsive
  const variants = {
    // Slot 0: Left
    0: { x: "-25vw", scale: 0.8, opacity: 0.6, z: -10, zIndex: 1 },
    // Slot 1: Center (more prominent)
    1: { x: 0, scale: 1.1, opacity: 1.5, z: 20, zIndex: 3 },
    // Slot 2: Right
    2: { x: "25vw", scale: 0.8, opacity: 0.6, z: -10, zIndex: 2 },
  };

  // --- 1. Data Structure ---
  const data = [
    {
      chartTitle: "AI-Driven Opportunity",
      chartSubtitle: "Conversation rate improvement",
      text: "Our AI solutions are positioned to revolutionize marketing effectiveness with measurable improvements in key performance indicators.",
      imageSrc: "/assets/investor/chart_1.png",
    },
    {
      chartTitle: "AI-Driven Opportunity",
      chartSubtitle: "Improvement in ROI",
      text: "Our AI solutions are positioned to revolutionize marketing effectiveness with measurable improvements in key performance indicators.",
      imageSrc: "/assets/investor/chart_2.png",
    },
    {
      chartTitle: "AI-Driven Opportunity",
      chartSubtitle: "AI-Adoption by 2030",
      text: "Our AI solutions are positioned to revolutionize marketing effectiveness with measurable improvements in key performance indicators.",
      imageSrc: "/assets/investor/chart_3.png",
    },
    {
      chartTitle: "Market Growth Projection",
      chartSubtitle: "New AI Patents Filed Annually",
      text: "The digital marketing landscape is experiencing unprecedented growth, with AI-driven technologies leading the transformation.",
      imageSrc: "/assets/investor/chart_4.png",
      imageSrc1: "/assets/investor/chart_5.png",
    },
  ];
  const [currentIndex, setCurrentIndex] = useState(0);
  const item = data[currentIndex];

  // --- 2. useEffect for the 2-Second Interval Animation ---
  useEffect(() => {
    // Set up the interval
    const intervalId = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
    }, 2000);

    return () => clearInterval(intervalId);
  }, []);


  useLayoutEffect(() => {
    if (!containerRef.current) return;

    
    const sections = [
      ".three-right",
      ".six-right",
      ".four-right",
      ".four-left",
      ".five-right",
      ".five-left",
      ".seven-right",
      ".seven-left",
      ".eight-right",
      ".eight-left",
    ];

    // Your original, correct logic
    sections.forEach((cls) => {
      if (cls === ".three-right") {
        gsap.set(cls, { x: "50%" }); // [cite: 11]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".four-right") {
        gsap.set(cls, { x: "50%" }); // [cite: 13]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".four-left") {
        gsap.set(cls, { x: "-50%" }); // [cite: 15]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".five-right") {
        gsap.set(cls, { x: "50%" }); // [cite: 18]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".five-left") {
        gsap.set(cls, { x: "-50%" }); // [cite: 21]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".six-right") {
        gsap.set(cls, { x: "50%" }); // [cite: 24]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".seven-right") {
        gsap.set(cls, { x: "50%" }); // [cite: 27]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".seven-left") {
        gsap.set(cls, { x: "-50%" }); // [cite: 30]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".eight-right") {
        gsap.set(cls, { x: "50%" }); // [cite: 33]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      } else if (cls === ".eight-left") {
        gsap.set(cls, { x: "-50%" }); // [cite: 36]
        gsap.to(cls, {
          x: 0,
          duration: 1,
          ease: "power2.inOut",
          delay: 0.4,
          scrollTrigger: {
            trigger: cls,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
      }
    });

    // No return function needed
  }, []); 

  // --- 4. BorderedBox Component ---
  const BOX_SVG_WIDTH = 400;
  const BOX_SVG_HEIGHT = 350;
  const CUT_OFFSET = 70;

  const BorderedBox = ({ title, content }: any) => {
    const polygonPoints = `
    0,0
    ${BOX_SVG_WIDTH},0
    ${BOX_SVG_WIDTH},${BOX_SVG_HEIGHT - CUT_OFFSET}
    ${BOX_SVG_WIDTH - CUT_OFFSET},${BOX_SVG_HEIGHT}
    0,${BOX_SVG_HEIGHT}
  `;

    return (
      //  Changed w-[350px] to `w-full max-w-[350px]` to be responsive
      <div className="relative group min-h-[400px] w-full max-w-[350px] transition duration-300 ease-in-out hover:scale-[1.02]">
        {/* SVG for the border */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${BOX_SVG_WIDTH} ${BOX_SVG_HEIGHT}`}
          preserveAspectRatio="none"
        >
          <polygon
            points={polygonPoints}
            fill="none"
            stroke="#ffffff2a"
            strokeWidth="2"
          />
        </svg>

        {/* SVG for the dark background fill */}
        <svg
          className="absolute inset-0 w-full h-full p-[2px]"
          viewBox={`0 0 ${BOX_SVG_WIDTH} ${BOX_SVG_HEIGHT}`}
          preserveAspectRatio="none"
        >
          <polygon points={polygonPoints} fill="#ffffff0d" stroke="none" />
        </svg>

        {/* Content inside the box */}
        <div className="absolute inset-0 p-6 flex flex-col justify-start text-white">
          <h3 className="text-2xl font-bold mb-4 whitespace-pre-line">
            {title}
          </h3>
          <p className="text-gray-300 text-base">{content}</p>
        </div>
      </div>
    );
  };

  // --- 5. SourceData Array ---
  const SourceData = [
    {
      title: "Global Digital Marketing Spend",
      content:
        "Our global spend numbers are based on reputable forecasts from eMarketer, which has reported digital ad spending figures consistently reaching ~$600 billion, with projections approaching $1 trillion in the coming years.",
    },
    {
      title: `Generative AI \n Adoption`,
      content:
        "For both global and India-specific adoption rates, we selected industry analyses like the Sequencr report and data from Exploding Topics that reflect current trends in AI deployment across enterprises.",
    },
    {
      title: "Conversion Rate Improvement",
      content:
        "The 30% conversion lift is supported by insights from LinkedIn articles by industry experts discussing predictive AI's impact on marketing campaigns.",
    },
  ];

  useEffect(() => {
    // Initialize Lenis smooth scrolling
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      ScrollTrigger.update();
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(value) {
        if (arguments.length && typeof value === 'number') lenis.scrollTo(value);
        else return lenis.scroll;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
    });

    const sections = gsap.utils.toArray<HTMLElement>(".sticky-section");

    sections.forEach((section, i) => {
      const next = sections[i + 1];

      // Pin each section
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        pin: true,
        pinSpacing: false,
        scrub: true,
        scroller: document.body,
      });

      // Fade out when next section comes in
      if (next) {
        gsap.fromTo(
          section,
          { opacity: 1 },
          {
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom", // when next enters view
              end: "top top", // until next hits top
              scrub: true,
              scroller: document.body,
            },
          }
        );
      }
    });

    ScrollTrigger.addEventListener("refresh", () => lenis.resize());
    ScrollTrigger.refresh();

    return () => {
      lenis.destroy();
      ScrollTrigger.killAll();
    };
  }, []);

  const [showDown, setShowDown] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const pageHeight = document.documentElement.scrollHeight;

      // If user reached near the bottom (with 20px margin)
      setShowDown(scrollPosition >= pageHeight - 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const router = useRouter();
  return (
    <>
      <main
        id="investor"
        className="relative w-full min-h-screen pointer-events-none overflow-x-hidden"
      >
        <div className="scroll-container">
          {/* Fixed THREE.js Canvas */}
          <div
            id="app"
            ref={containerRef}
            className="fixed top-0 left-0 w-full h-screen z-0"
          />

          {/* Top Info Frame
        <div className="fixed top-0 left-0 w-full flex p-6 z-[100] pointer-events-none">
          <div className="pointer-events-auto mx-auto text-white text-sm bg-white/5 backdrop-blur-md backdrop-blur-sm px-4 py-2 rounded-full border border-white/10 flex items-center shadow-lg">
            <Zap className="w-4 h-4 mr-2 text-yellow-400" />
            Hint: Click to speed up the presentation
          </div>
        </div> */}

          <div
            ref={scrollContainerRef}
            className="scroll-container w-full relative z-10 p-4 md:p-8 lg:p-12 pointer-events-auto"
          >
            <button className="fixed right-5 bottom-10 z-50">
              {showDown ? (
                <a href="#center-content">
                  <ArrowUpCircle className="w-12 h-11 font-extralight rounded-2xl bg-white/5 border backdrop-blur-xl" />
                </a>
              ) : (
                <a href="#request">
                  <ArrowDownCircle className="w-12 h-11 font-extralight rounded-2xl bg-white/5 border backdrop-blur-xl" />
                </a>
              )}
            </button>
            {/* Centered Content Block */}
            <div id="center-content" className="flex flex-col justify-center items-center min-h-screen pb-20 ">
              {/* Setting a dark background for the overall section to match the image */}
              <div className="bg-white/5 backdrop-blur-md p-4 md:p-8 rounded-3xl text-center w-full max-w-7xl shadow-2xl border border-white/10 transition-all duration-500 ">
                {/* Header Content */}
                <h2 className="text-lg lg:text-4xl font-extrabold mb-4 text-white tracking-tight">
                  Democratizing Global Trading with Agentic AI
                </h2>
                <p className="text-gray-300 mb-5 text-justify lg:text-center text-xs lg:text-xl max-w-3xl mx-auto">
                  Financial Trading is building the world's first truly
                  intelligent, 24/7 global trading platform powered by
                  autonomous AI agents. We're seeking
                  <strong className="text-white font-extrabold">$5M</strong> in
                  pre-seed funding to capture the rapidly growing retail trading
                  market.
                </p>

                {/* Image Stack/Carousel Container */}
                <div className="bg-white/5 backdrop-blur-md p-2 sm:p-6 rounded-3xl flex flex-col items-center w-full max-w-4xl mx-auto shadow-inner border border-white/10">
                  <h3 className="font-bold hidden lg:flex text-lg text-white mb-1">
                    24/7 Global Markets
                  </h3>
                  <p className="tracking-wide hidden lg:flex text-gray-400 text-sm mb-4">
                    Powered by Intelligent AI Agents
                  </p>

                  {/* Placeholder for the Carousel Display Area (Keeping structure for context) */}
                  {/* <div className="relative w-full flex justify-center items-center h-52 overflow-hidden"> */}
                  {/* NOTE: The actual carousel logic (positions, motion.Image
                    is omitted here as it relies on React/Framer Motion and is large, 
                    fill, variants) 
                    but the container is preserved for layout context. 
                */}
                  {/* Carousel Display Area */}
                  <div className="relative w-full flex justify-center items-center h-40 lg:h-52 overflow-hidden">
                    {positions.map((pos, i) => {
                      // pos is the image index (which image is being displayed)
                      // i is the slot index (0: Left, 1: Center, 2: Right)
                      return (
                        <motion.img
                        key={images[pos]}
                          src={images[pos]}
                          alt={`App Screenshot ${pos + 1}`}
                          initial={{ opacity: 0 }}
                          animate={variants[i]} // Using responsive variants
                          transition={{ duration: 1.0, ease: "easeInOut" }}
                          className="absolute w-44 h-32 lg:w-80 lg:h-48 object-cover rounded-xl shadow-2xl cursor-pointer border-4 border-white/5 transition-colors duration-300"
                          style={{
                            transformOrigin: "center",
                            filter:
                              i === 1
                                ? "none"
                                : "grayscale(100%) brightness(0.7)",
                          }}
                        />
                      );
                    })}
                  </div>
                  {/* </div> */}
                </div>
              </div>

              {/* --- Key Features Section (Crucial Responsiveness Change) --- */}
              {/* Default to a column layout (flex-col) for mobile/tablet, 
           then switch to a row (sm:flex-row) for desktop-like view. 
           Added 'gap-4' for consistent spacing. 
        */}
              <div className="flex justify-center w-full">
                <div className="max-w-7xl w-full">
                  <div className="flex flex-col lg:flex-row gap-4  sm:justify-between mt-8 text-white/90">
                    <div className="px-10 py-3  flex items-center flex-col bg-white/10 border border-white/20 rounded-xl shadow-md sm:flex-initial transition-transform duration-300 hover:scale-[1.02] sm:w-auto w-full">
                      <p className=" lg:text-lg text-sm text-white">
                        <b>300k</b> users targeted in 8 quarters
                      </p>
                    </div>

                    <div className="px-10 py-3 flex items-center flex-col bg-white/10 border border-white/20 rounded-xl shadow-md sm:flex-initial transition-transform duration-300 hover:scale-[1.02] sm:w-auto w-full">
                      <p className=" lg:text-lg text-sm text-white">
                        <b>20+ </b> expert team members
                      </p>
                    </div>

                    <div className="px-10 py-3 flex items-center flex-col bg-white/10 border border-white/20 rounded-xl shadow-md sm:flex-initial transition-transform duration-300 hover:scale-[1.02] sm:w-auto w-full">
                      <p className=" lg:text-lg text-sm text-white">
                        <b>Agentic AI</b> technology
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* <div className="  flex flex-col items-center justify-center gap-8 px-12"> */}
          {/* Second Page */}
          <div className=" sticky-section sticky top-0 h-screen bg-white/5 backdrop-blur-md max-w-7xl mx-auto mb-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center p-4">
            <div className="h-[90vh] flex flex-col justify-center">
              {/*  Responsive Typography */}
              <h2 className="text-3xl md:text-4xl font-bold text-center mb-2">
                Invest in AI
              </h2>
              <p className="text-lg md:text-xl text-center text-gray-400 mb-8">
                Invest in the Future of AI Technology
              </p>

              <div className="justify-center flex items-center my-10 p-2 sm:p-8 max-w-4xl w-full">
                <div className="max-w-lg w-full">
                  {/* Dynamic Chart and Text Section */}
                  <div className="bg-white/5 backdrop-blur-md rounded-3xl border-0 lg:border-2 border-white/10 pt-6 overflow-hidden text-center flex flex-col items-center justify-center min-h-[300px] transition-all duration-500">
                    <h3 className="text-lg font-semibold mb-4 text-gray-200">
                      {item.chartTitle}
                    </h3>
                    <p className="text-md text-gray-400 mb-6">
                      {item.chartSubtitle}
                    </p>

                    <div className="mb-6">
                      <Image
                        src={item.imageSrc}
                        alt={item.chartTitle}
                        height={140}
                        width={140}
                        className="  transition-opacity duration-500"
                      />
                    </div>

                    <p className="text-sm bg-transparent lg:bg-gradient-to-r from-[#000000] to-[#282831] border-0 lg:border-t-2 border-white/25 py-4 px-3 text-center lg:text-start text-gray-300 transition-opacity duration-500">
                      {item.text}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Third Page - Slides from RIGHT to LEFT */}
          <div className="sticky-section sticky top-0 h-screen md:h-screen  bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center">
            <div className="container mx-auto px-4 py-12">
              <div className="text-center mb-16">
                {/*  Responsive Typography */}
                <h1 className="text-lg md:text-4xl font-bold mb-6">
                  Global Market Potential
                  <br />& Growth Opportunity
                </h1>
                <p className="text-md md:text-xl text-gray-300 max-w-4xl mx-auto">
                  Our AI-powered marketing platform is positioned to capture
                  significant market share in the rapidly expanding digital
                  marketing landscape
                </p>
              </div>

              <div className="max-w-6xl mx-auto relative overflow-hidden">
                {/*  Added `translate-x-[50%]` for flicker fix */}
                <div className="three-right flex gap-8 translate-x-[50%]">
                  {/*  `flex-col md:flex-row` for responsive stacking */}
                  <div className="flex flex-col md:flex-row w-full">
                    {/*  `w-full md:w-1/2` */}
                    <div className="bg-white/5 backdrop-blur-md w-full md:w-1/2 rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none border-0 lg:border-2 border-white/10 border-b-0 md:border-r-0 md:border-b-2 pb-0 pt-8 lg:p-8">
                      <div className="text-center lg:mb-6 mb-14">
                        <p className="text-sm text-gray-400">
                          Growing at 12% CAGR
                        </p>
                      </div>
                      <div className="flex  items-end justify-end gap-12 ">
                        <div
                          className="relative "
                          // style={{ width: "120px", height: "180px" }}
                        >
                          <Image
                            src="/assets/investor/chart_4.png"
                            width={120}
                            height={200}
                            alt="chart showing graph"
                          />
                        </div>
                        <div
                          className="relative"
                          style={{ width: "120px", height: "200" }}
                        >
                          <Image
                            src="/assets/investor/chart_5.png"
                            fill
                            alt="chart showing graph"
                          />
                        </div>
                      </div>
                    </div>
                    {/*  `w-full md:w-1/2` */}
                    <div className="lg:bg-black bg-white/5 backdrop-blur-md w-full md:w-1/2 p-8 rounded-b-3xl md:rounded-e-3xl md:rounded-bl-none border-0 lg:border-2 border-white/10 border-t-0 md:border-l-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                      {/*  Responsive Typography */}
                      <h2 className="text-lg md:text-3xl text-start font-bold mb-6">
                        Global Digital Marketing Spend
                      </h2>
                      <p className="text-gray-300 text-md leading-relaxed">
                        ~$600 billion in 2025, growing at 12% CAGR; projected to
                        reach ~$1 trillion by 2030
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* fourth Page */}
          <div className="sticky-section sticky top-0 h-screen md:h-screen  bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center">
            <div className="container mx-auto px-4 py-12">
              <div className="flex flex-col gap-8">
                {/* --- Section 4-Right --- */}
                <div className="max-w-6xl mx-auto  relative overflow-hidden">
                  {/*  Added `translate-x-[50%]` for flicker fix */}
                  <div className="four-right flex gap-8 translate-x-[50%]">
                    {/*  `flex-col md:flex-row` for responsive stacking */}
                    <div className="flex flex-col mt-20 lg:mt-0 md:flex-row w-full">
                      {/*  `w-full md:w-[50%]` */}
                      <div className="bg-white/5 backdrop-blur-md w-full md:w-[50%] rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none border-0 lg:border-2 border-white/10 border-b-0 md:border-r-0 md:border-b-2 py-8 px-6">
                        <div className="flex items-center flex-wrap justify-center gap-12 relative top-4  h-32 lg:h-44">
                          <div
                            className="relative"
                            style={{ width: "120px", height: "180px" }}
                          >
                            <Image
                              src="/assets/investor/chart_6.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                          <div
                            className="relative"
                            style={{ width: "120px", height: "180px" }}
                          >
                            <Image
                              src="/assets/investor/chart_7.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                        </div>
                      </div>
                      {/*  `w-full md:w-1/2` and responsive padding */}
                      <div className="lg:bg-black bg-white/5 backdrop-blur-md w-full md:w-1/2 px-8 md:px-14 py-8 rounded-b-3xl md:rounded-e-3xl md:rounded-bl-none border-0 lg:border-2 border-white/10 border-t-0 md:border-l-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                        {/*  Responsive Typography */}
                        <h2 className="text-lg md:text-3xl text-start font-bold mb-2 lg:mb-6">
                          Generative AI Adoption
                        </h2>
                        <p className="text-gray-300 text-center lg:text-start text-lg leading-relaxed">
                          50% of enterprises currently; forecast to increase to
                          80% by 2030
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* --- Section 4-Left --- */}
                <div className="max-w-6xl mx-auto relative overflow-hidden">
                  {/*  Added `` for flicker fix */}
                  <div className="four-left flex gap-8 ">
                    {/*  `flex-col-reverse md:flex-row` for responsive stacking (reverse order on mobile) */}
                    <div className="flex flex-col-reverse mb-20 md:flex-row w-full">
                      {/*  `w-full md:w-1/2` and responsive padding */}
                      <div className=" bg-white/5 backdrop-blur-md lg:bg-black w-full md:w-1/2 px-8 md:px-20 py-6 lg:py-8 rounded-b-3xl md:rounded-l-3xl md:rounded-br-none border-0 lg:border-2 border-white/10 border-t-0 md:border-r-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                        <h2 className="text-lg md:text-3xl text-center lg:text-start font-bold mb-4 lg:mb-6">
                          Conversion Rate Improvement
                        </h2>
                        <p className="text-gray-300 text-lg text-center lg:text-start leading-relaxed">
                          AI-driven campaigns deliver an average increase of 30%
                          in conversion rates
                        </p>
                      </div>
                      {/*  `w-full md:w-[50%]` */}
                      <div className="bg-white/5 backdrop-blur-md w-full md:w-[50%] rounded-t-3xl md:rounded-r-3xl md:rounded-tl-none border-0 lg:border-2 border-white/10 border-b-0 md:border-l-0 md:border-b-2 p-8">
                        <div className="flex items-end justify-center flex-wrap gap-12 h-32 lg:h-44">
                          <div
                            className="relative"
                            style={{ width: "140px", height: "200px" }}
                          >
                            <Image
                              src="/assets/investor/chart_2.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* fifth Page */}
          <div className="sticky-section sticky top-0 h-screen md:h-screen  bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center">
            <div className="container mx-auto px-4 py-12">
              <div className="flex flex-col gap-8">
                {/* --- Section 5-Right --- */}
                <div className="max-w-6xl mx-auto relative overflow-hidden">
                  {/*  Added `translate-x-[50%]` for flicker fix */}
                  <div className="five-right flex gap-8 translate-x-[50%]">
                    {/*  `flex-col md:flex-row` for responsive stacking */}
                    <div className="flex flex-col mt-20 lg:mt-0 md:flex-row w-full">
                      <div className="bg-white/5 backdrop-blur-md w-full md:w-1/2 rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none border-0 lg:border-2 border-white/10 border-b-0 md:border-r-0 md:border-b-2 py-8 px-6">
                        <div className="flex items-center flex-wrap justify-center gap-12 relative top-4 h-32 lg:h-44">
                          <div
                            className="relative"
                            style={{ width: "140px", height: "180px" }}
                          >
                            <Image
                              src="/assets/investor/chart_1.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md lg:bg-black w-full md:w-1/2 px-8 md:px-24 py-8 rounded-b-3xl md:rounded-e-3xl md:rounded-bl-none border-0 lg:border-2 border-white/10 border-t-0 md:border-l-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                        <h2 className="text-lg md:text-3xl text-start font-bold mb-2 lg:mb-6">
                          ROI Enhancement
                        </h2>
                        <p className="text-gray-300 text-lg text-center lg:text-start leading-relaxed">
                          Generative AI integration yields approximately 25%
                          improvement in ROI
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* --- Section 5-Left --- */}
                <div className="max-w-6xl mx-auto relative overflow-hidden">
                  {/*  Added `` for flicker fix */}
                  <div className="five-left flex gap-8 ">
                    {/*  `flex-col-reverse md:flex-row` for responsive stacking */}
                    <div className="flex flex-col mb-20 lg:mb-0 md:flex-row-reverse w-full">
                      <div className="bg-white/5 backdrop-blur-md w-full md:w-[50%] rounded-t-3xl md:rounded-r-3xl md:rounded-tl-none border-0 lg:border-2 border-white/10 border-b-0 md:border-l-0 md:border-b-2 py-8 ">
                        <div className="flex items-center flex-wrap justify-center gap-12 relative top-4 h-32 lg:h-44">
                          <div
                            className="relative"
                            style={{ width: "140px", height: "180px" }}
                          >
                            <Image
                              src="/assets/investor/chart_8.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md lg:bg-black w-full md:w-1/2 px-8 md:px-9 py-6 lg:py-8 rounded-b-3xl md:rounded-l-3xl md:rounded-br-none border-0 lg:border-2 border-white/10 border-t-0 md:border-r-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                        <h2 className="text-lg md:text-3xl text-start font-bold mb-2 lg:mb-6">
                          Market Share Opportunity
                        </h2>
                        <p className="text-gray-300 text-lg text-center lg:text-start leading-relaxed">
                          Capturing 1–2% of the market represents a potential
                          opportunity of ~$10–$12 billion by 2030
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* sixth Page */}
          <div className="sticky-section sticky top-0 h-screen md:h-screen bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center">
            <div className="container mx-auto px-4 py-12">
              <div className="text-center lg:mb-16">
                <h1 className="text-2xl md:text-4xl font-bold mb-6 ">
                  India-Focused Market Potential
                  <br />& Growth Opportunity
                </h1>
              </div>
              <div className="max-w-6xl mx-auto relative overflow-hidden">
                {/*  Added `translate-x-[50%]` for flicker fix */}
                <div className="six-right flex gap-8  translate-x-[50%]">
                  {/*  `flex-col md:flex-row-reverse` for responsive stacking */}
                  <div className="flex w-full flex-col mt-10 lg:mt-0 md:flex-row-reverse ">
                    <div className="bg-white/5 backdrop-blur-md lg:bg-black w-full md:w-1/2 p-8 rounded-t-3xl md:rounded-r-3xl md:rounded-tl-none border-0 lg:border-2 border-white/10 border-b-0 md:border-l-0 md:border-b-2 flex flex-col justify-around items-center h-full">
                      <h2 className="text-xl md:text-3xl text-start font-bold mb-6">
                        India Digital Marketing Spend
                      </h2>
                      <p className="text-gray-300 text-lg text-center lg:text-start leading-relaxed">
                        ~$30 billion in 2025, growing at 15% CAGR; projected to
                        reach ~$50 billion by 2030
                      </p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-md w-full md:w-1/2 rounded-b-3xl md:rounded-l-3xl md:rounded-br-none border-0 lg:border-2 border-white/10 border-t-0 md:border-r-0 md:border-t-2 p-8">
                      <div className="text-center mb-6">
                        <p className="text-sm text-gray-400">
                          Growing at 15% CAGR
                        </p>
                      </div>
                      <div className="flex items-end justify-center gap-12 h-45 lg:h-64">
                        <div
                          className="relative flex items-end mb-4 lg:mb-0"
                          style={{ width: "120px", height: "180px" }}
                        >
                          <Image
                            src="/assets/investor/chart_4.png"
                            fill
                            alt="chart showing graph"
                          />
                        </div>
                        <div
                          className="relative mb-6"
                          style={{ width: "140px", height: "200px" }}
                        >
                          <Image
                            src="/assets/investor/chart_5.png"
                            fill
                            alt="chart showing graph"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Seventh Page */}
          <div className="sticky-section sticky top-0 h-screen md:h-screen  bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center">
            <div className="container mx-auto px-4 py-12">
              <div className="flex flex-col gap-4 lg:gap-8">
                {/* --- Section 4-Right --- */}
                <div className="max-w-6xl mx-auto relative overflow-hidden">
                  {/*  Added `translate-x-[50%]` for flicker fix */}
                  <div className="seven-right flex gap-8 translate-x-[50%]">
                    <div className="flex flex-col mt-20 lg:mt-0 md:flex-row w-full items-stretch">
                      {/* Image Box */}
                      <div
                        className="flex-1 bg-white/5 backdrop-blur-md rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none 
        border-0 lg:border-2 border-white/10 border-b-0 md:border-r-0 md:border-b-2 
        py-4 lg:py-8 flex items-center justify-center px-0 lg:px-20 h-full"
                      >
                        <div className="flex justify-center items-center gap-8 h-32 lg:h-full">
                          <div
                            className="relative"
                            style={{ width: "140px", height: "200px" }}
                          >
                            <Image
                              src="/assets/investor/chart_2.png"
                              alt="financial chart"
                              fill
                              className="object-contain w-full h-full"
                            />
                          </div>
                          <div
                            className="relative"
                            style={{ width: "140px", height: "200px" }}
                          >
                            <Image
                              src="/assets/investor/chart_9.png"
                              alt="financial chart"
                              fill
                              className="object-contain w-full h-full"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Content Box */}
                      <div
                        className="flex-1 bg-white/5 backdrop-blur-md lg:bg-black px-8 md:px-20 py-8 rounded-b-3xl 
        md:rounded-r-3xl md:rounded-bl-none border-0 lg:border-2 border-white/10 border-t-0 
        md:border-l-0 md:border-t-2 flex flex-col justify-center h-full"
                      >
                        <h2 className="text-xl text-center md:text-3xl font-bold mb-2 lg:mb-6">
                          Generative AI Adoption <br /> in India
                        </h2>
                        <p className="text-gray-300 text-lg leading-relaxed lg:text-start text-center">
                          Approximately 30% of enterprises currently; <br />
                          forecast to increase to 60% by 2030
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* --- Section 7-Left --- */}
                <div className="max-w-7xl mx-auto relative overflow-hidden">
                  <div className="seven-left flex gap-3">
                    <div className="flex flex-col-reverse mb-20 md:flex-row w-full items-stretch">
                      {/* Content Box */}
                      <div
                        className="flex-1 bg-white/5 backdrop-blur-md lg:bg-black px-8 md:px-14 pt-2 lg:py-8 
        rounded-b-3xl md:rounded-l-3xl md:rounded-br-none border-0 lg:border-2 
        border-white/10 border-t-0 md:border-r-0 md:border-t-2 flex flex-col justify-center"
                      >
                        <h2 className="text-lg md:text-3xl font-bold mb-2 lg:mb-6 text-start">
                          Conversion Rate Improvement
                        </h2>
                        <p className="text-gray-300 text-lg leading-relaxed lg:text-start text-center">
                          AI-powered campaigns achieve around a 30% boost in
                          conversion rates.
                        </p>
                      </div>

                      {/* Image Box */}
                      <div
                        className="flex-1 bg-white/5 backdrop-blur-md py-2 px-8 md:px-14 rounded-t-3xl 
        md:rounded-r-3xl md:rounded-tl-none border-0 lg:border-2 border-white/10 
        border-b-0 md:border-l-0 md:border-b-2 flex items-center justify-center h-32 lg:h-full"
                      >
                        <div
                          className="relative"
                          style={{ width: "160px", height: "230px" }}
                        >
                          <Image
                            src="/assets/investor/chart_2.png"
                            alt="Financial chart"
                            fill
                            className="object-contain w-full h-full"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Eighth Page */}
          <div className="sticky-section sticky top-0 h-screen md:h-screen  bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center">
            <div className="container mx-auto px-4 py-12">
              <div className="flex flex-col gap-8">
                {/* --- Section 8-Right --- */}
                <div className="max-w-6xl mx-auto relative overflow-hidden">
                  {/*  Added `translate-x-[50%]` for flicker fix */}
                  <div className="eight-right flex gap-8 translate-x-[50%]">
                    {/*  `flex-col md:flex-row` for responsive stacking */}
                    <div className="flex flex-col mt-20 lg:mt-0 md:flex-row w-full">
                      <div className="bg-white/5 backdrop-blur-md w-full md:w-1/2 rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none border-0 lg:border-2 border-white/10 border-b-0 md:border-r-0 md:border-b-2 py-8 px-6">
                        <div className="flex items-center flex-wrap justify-center gap-12 relative top-4 h-32 lg:h-44">
                          <div
                            className="relative"
                            style={{ width: "140px", height: "180px" }}
                          >
                            <Image
                              src="/assets/investor/chart_1.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md lg:bg-black w-full md:w-1/2 px-8 md:px-20 py-8 rounded-b-3xl md:rounded-e-3xl md:rounded-bl-none border-0 lg:border-2 border-white/10 border-t-0 md:border-l-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                        <h2 className="text-xl md:text-3xl text-start font-bold mb-2 lg:mb-6">
                          ROI Enhancement In India
                        </h2>
                        <p className="text-gray-300 text-lg text-center lg:text-start leading-relaxed">
                          Incorporating generative AI results in an estimated
                          25% increase in return on investment.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* --- Section 8-Left --- */}
                <div className="max-w-6xl mx-auto relative overflow-hidden">
                  {/*  Added `` for flicker fix */}
                  <div className="eight-left flex gap-8 ">
                    {/*  `flex-col-reverse md:flex-row` for responsive stacking */}
                    <div className="flex flex-col mb-20 lg:mb-0 md:flex-row-reverse w-full">
                      <div className="bg-white/5 backdrop-blur-md w-full md:w-[50%] rounded-t-3xl md:rounded-r-3xl md:rounded-tl-none border-0 lg:border-2 border-white/10 border-b-0 md:border-l-0 md:border-b-2 py-8 px-6">
                        <div className="flex items-center flex-wrap justify-center gap-12 relative mb-4 h-32 lg:h-44">
                          <div
                            className="relative "
                            style={{ width: "140px", height: "180px" }}
                          >
                            <Image
                              src="/assets/investor/chart_8.png"
                              fill
                              alt="chart showing graph"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md lg:bg-black w-full md:w-1/2 px-8 md:px-16 py-6 lg:py-8 rounded-b-3xl md:rounded-l-3xl md:rounded-br-none border-0 lg:border-2 border-white/10 border-t-0 md:border-r-0 md:border-t-2 flex flex-col justify-around items-center h-full">
                        <h2 className="text-xl md:text-3xl text-start font-bold mb-2 lg:mb-6">
                          Market share Opportunity
                        </h2>
                        <p className="text-gray-300 text-lg text-center lg:text-start leading-relaxed">
                          Capturing 1–2% of the market represents a potential
                          opportunity of ~$500M to ~$1B by 2030
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ninth page - Source Explanation */}
          <div className=" sticky-section sticky hidden top-0 h-screen bg-white/5 backdrop-blur-md max-w-7xl mx-auto my-20 gap-12 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner md:flex flex-col pt-10 pb-16 md:pb-10">
            {/*  Responsive Typography */}
            <h2 className="text-3xl md:text-4xl font-extrabold text-white text-center mb-10 md:mb-16 tracking-wider">
              Source Explanation
            </h2>
            {/*  Grid layout is already responsive (stacks on mobile) */}
            <div className="max-w-7xl  px-4 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-8 place-items-center md:place-items-start">
              {SourceData.map((item, index) => (
                <BorderedBox
                  key={index}
                  title={item.title}
                  content={item.content}
                />
              ))}
            </div>
          </div>

          {/* Tenth page - FAQ */}
          <div
            id="request"
            className="sticky-section pointer-events-auto  sticky top-0 h-screen bg-white/5 backdrop-blur-md max-w-7xl mx-auto mt-20 rounded-3xl border-0 lg:border-2 border-white/10 shadow-inner flex flex-col items-center justify-center py-10 "
          >
            <div className="max-w-6xl mx-auto space-y-4 lg:space-y-20 p-4">
              {/* CTA Section */}
              <div className="border border-gray-500 rounded-3xl p-5 lg:p-8 lg:mt-0 text-center ">
                <h2 className="text-xl md:text-4xl font-bold mb-4">
                  Ready to discuss investment opportunities?
                </h2>
                <p className="text-gray-300 text-lg mb-8 max-w-3xl mx-auto">
                  Schedule a 30 minute meeting with our executive team to <br />{" "}
                  explore how you can be part of our growth journey.
                </p>
                <CalendlyPopupButton className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors cursor-pointer">
                  Schedule Meeting
                </CalendlyPopupButton>
              </div>

              {/* FAQ Section */}
              <div className=" border border-gray-500 rounded-3xl p-6 lg:p-8">
                <h2 className="text-xl md:text-5xl font-bold text-center mb-4 lg:mb-12">
                  Frequently Asked Questions
                </h2>
                {/*  Grid is already responsive (stacks on mobile) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
                  {/* Question 1 */}
                  <div className="relative">
                    <div className="h-full">
                      <h3 className="text-md font-bold mg-0 lg:mb-4">
                        What is the minimum investment amount?
                      </h3>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        The minimum investment amount is $5,000,000 USD.
                        However, we're open to discussing different arrangements
                        for strategic partners.
                      </p>
                    </div>
                    {/* Vertical divider */}
                    <div className="hidden md:block absolute top-0 right-0 w-px h-full bg-gray-500"></div>
                  </div>

                  {/* Question 2 */}
                  <div className="relative">
                    <div className="h-full">
                      <h3 className="text-md font-bold mg-0 lg:mb-4">
                        What is the expected timeline for ROI?
                      </h3>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        We project significant returns within 3-5 years, with
                        potential for earlier liquidity events based on our
                        growth trajectory and market conditions.
                      </p>
                    </div>
                    {/* Vertical divider */}
                    <div className="hidden md:block absolute top-0 right-0 w-px h-full bg-gray-500"></div>
                  </div>

                  {/* Question 3 */}
                  <div>
                    <h3 className="text-md font-bold mg-0 lg:mb-4">
                      How will the funds be allocated?
                    </h3>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      40% will be allocated to AI infrastructure development,
                      30% to cloud services expansion, and 30% to talent
                      acquisition in specialized AI roles.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* </div> */}
      </main>
    </>
  );
};

export default InfiniteLights;
