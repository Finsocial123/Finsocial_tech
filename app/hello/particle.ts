import {
  DirectionalLight,
  InstancedMesh,
  MeshStandardNodeMaterial,
  BufferGeometry,
  WebGPURenderer,
} from 'three/webgpu';
import {
  attribute,
  Fn,
  normalLocal,
  rotate,
  uniform,
  UniformNode,
  Node,
} from 'three/tsl';

import ParticlesCompute from './particleCompute';

// Define a full interface for all parameters
export interface IParticlesParams {
  count: number;
  size: number;
  materialParams: { metalness: number; roughness: number };
  noiseCoordScale: number;
  noiseIntensity: number;
  noiseTimeCoef: number;
  attractionRadius1: number;
  attractionRadius2: number;
  maxVelocity: number;
  geometry: BufferGeometry;
}

// Default params (geometry is added in main.ts)
export const defaultParams = {
  count: 250000,
  size: 1,
  materialParams: { metalness: 0.75, roughness: 0.25 },
  noiseCoordScale: 0.01,
  noiseIntensity: 0.0025,
  noiseTimeCoef: 0.375,
  attractionRadius1: 250,
  attractionRadius2: 350,
  maxVelocity: 0.1,
};

export default class Particles extends InstancedMesh {
  params: IParticlesParams;
  compute: ParticlesCompute;
  uniforms: {
    size: UniformNode<number>;
    [key: string]: UniformNode<any>; // Allow compute uniforms
  };
  light1: DirectionalLight;
  light2: DirectionalLight;
  material: MeshStandardNodeMaterial;

  constructor(renderer: WebGPURenderer, params: IParticlesParams) {
    const _params = { ...defaultParams, ...params };

    const material = new MeshStandardNodeMaterial(_params.materialParams);

    super(_params.geometry, material, _params.count);
    this.params = _params;
    this.material = material; // Store material reference

    this.frustumCulled = false;
    this.initLights();

    this.compute = new ParticlesCompute(renderer, this.params);
    this.uniforms = {
      ...this.compute.uniforms,
      size: uniform(this.params.size),
    };

    this.material.size = this.uniforms.size;
    this.material.colorNode = this.compute.colorBuffer.toAttribute();

    const positionNode = this.compute.positionBuffer.toAttribute();
    const rotationNode = this.compute.rotationBuffer.toAttribute();

    this.material.positionNode = Fn(() => {
      const position: Node = rotate(attribute('position'), rotationNode);
      position
        .mulAssign(positionNode.w.mul(this.material.size!))
        .addAssign(positionNode);

      normalLocal.assign(rotate(normalLocal, rotationNode));

      return position;
    })() as Node;
  }

  async update(time: { delta: number; elapsed: number }) {
    await this.compute.update(time);
  }

  initLights() {
    const light1 = (this.light1 = new DirectionalLight(0xff9060, 2));
    light1.position.set(-1, -1, 0);
    light1.target.position.set(0, 0, 0);
    this.add(light1);
    this.add(light1.target);

    const light2 = (this.light2 = new DirectionalLight(0x6090ff, 2));
    light2.position.set(1, 1, 0);
    light2.target.position.set(0, 0, 0);
    this.add(light2);
    this.add(light2.target);
  }

  dispose() {
    this.compute.dispose();
    this.geometry.dispose();
    this.material.dispose();
  }
}