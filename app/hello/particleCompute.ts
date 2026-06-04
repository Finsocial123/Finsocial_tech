import { Vector4 } from 'three';
import {
  clamp,
  Fn,
  instancedArray,
  instanceIndex,
  length,
  smoothstep,
  uniform,
  vec3,
  UniformNode,
  InstancedBufferAttributeNode,
  BaseComputationNode,
} from 'three/tsl';
import { WebGPURenderer } from 'three/webgpu';
import { psrdnoise3Fn } from './psrdnoise3';
import { IParticlesParams } from './particle';

const rnd = Math.random;

type ComputeUniforms = {
  timeDelta: UniformNode<number>;
  timeNoise: UniformNode<number>;
  noiseCoordScale: UniformNode<number>;
  noiseIntensity: UniformNode<number>;
  attractionRadius1: UniformNode<number>;
  attractionRadius2: UniformNode<number>;
  maxVelocity: UniformNode<number>;
};

export default class ParticlesCompute {
  renderer: WebGPURenderer;
  params: IParticlesParams;
  uniforms: ComputeUniforms;

  positionBuffer: InstancedBufferAttributeNode;
  velocityBuffer: InstancedBufferAttributeNode;
  rotationBuffer: InstancedBufferAttributeNode;
  deltaRotationBuffer: InstancedBufferAttributeNode;
  colorBuffer: InstancedBufferAttributeNode;

  computeParticles: BaseComputationNode;

  constructor(renderer: WebGPURenderer, params: IParticlesParams) {
    this.renderer = renderer;
    this.params = params;

    const timeDelta = uniform(0.0);
    const timeNoise = uniform(0.0);
    const noiseCoordScale = uniform(params.noiseCoordScale);
    const noiseIntensity = uniform(params.noiseIntensity);
    const attractionRadius1 = uniform(params.attractionRadius1);
    const attractionRadius2 = uniform(params.attractionRadius2);
    const maxVelocity = uniform(params.maxVelocity);

    this.uniforms = {
      timeDelta,
      timeNoise,
      noiseCoordScale,
      noiseIntensity,
      attractionRadius1,
      attractionRadius2,
      maxVelocity,
    };

    // -----------------------
    // POSITION & VELOCITY DATA
    // -----------------------
    const positionData = new Float32Array(params.count * 4);
    const velocityData = new Float32Array(params.count * 4);
    const pos = new Vector4();
    const vel = new Vector4();

    for (let i = 0; i < params.count; i++) {
      pos.set(rnd(), rnd(), rnd(), 0);
      pos.subScalar(0.5).normalize().multiplyScalar(rnd() * params.attractionRadius1);
      pos.w = rnd() * 0.9 + 0.1; // displacement intensity
      pos.toArray(positionData, i * 4);

      vel.set(0, 0, 0, rnd() * 0.75 + 0.25);
      vel.toArray(velocityData, i * 4);
    }

    // -----------------------
    // ROTATION, DELTA ROTATION & COLOR
    // -----------------------
    const rotationData = new Float32Array(params.count * 3);
    const deltaRotationData = new Float32Array(params.count * 3);
    const colorData = new Float32Array(params.count * 3);

    for (let i = 0; i < params.count; i++) {
      rotationData[i * 3 + 0] = (rnd() - 0.5) * Math.PI * 2;
      rotationData[i * 3 + 1] = (rnd() - 0.5) * Math.PI * 2;
      rotationData[i * 3 + 2] = (rnd() - 0.5) * Math.PI * 2;

      deltaRotationData[i * 3 + 0] = rnd() + 0.25;
      deltaRotationData[i * 3 + 1] = rnd() + 0.25;
      deltaRotationData[i * 3 + 2] = rnd() + 0.25;

      const col = rnd() * 0.75 + 0.25;
      colorData[i * 3 + 0] = col;
      colorData[i * 3 + 1] = col;
      colorData[i * 3 + 2] = col;
    }

    // -----------------------
    // CREATE GPU BUFFERS
    // -----------------------
    this.positionBuffer = instancedArray(positionData, 'vec4');
    this.velocityBuffer = instancedArray(velocityData, 'vec4');
    this.rotationBuffer = instancedArray(rotationData, 'vec3');
    this.deltaRotationBuffer = instancedArray(deltaRotationData, 'vec3');
    this.colorBuffer = instancedArray(colorData, 'vec3');

    // -----------------------
    // COMPUTE FUNCTION
    // -----------------------
    this.computeParticles = Fn(() => {
      const position = this.positionBuffer.element(instanceIndex);
      const velocity = this.velocityBuffer.element(instanceIndex);

      // noise field
      const psrd = psrdnoise3Fn(
        position.xyz.mul(this.uniforms.noiseCoordScale),
        vec3(0.0),
        this.uniforms.timeNoise
      ).toVar();

      const displacement = psrd.xyz
        .mul(this.uniforms.noiseIntensity)
        .mul(position.w);
      velocity.xyz.addAssign(displacement);

      // attraction
      const dv = position.xyz.mul(-1);
      const coef = smoothstep(
        this.uniforms.attractionRadius1,
        this.uniforms.attractionRadius2,
        length(dv)
      );
      velocity.xyz.addAssign(dv.normalize().mul(coef).mul(0.25));

      // velocity limit
      velocity.xyz.assign(
        clamp(velocity, this.uniforms.maxVelocity.negate(), this.uniforms.maxVelocity)
      );

      position.xyz.addAssign(velocity.xyz);

      const rotation = this.rotationBuffer.element(instanceIndex);
      const deltaRotation = this.deltaRotationBuffer.element(instanceIndex);
      rotation.addAssign(deltaRotation.mul(this.uniforms.timeDelta));
    })().compute(params.count);
  }

  async update(time: { delta: number; elapsed: number }) {
    this.uniforms.timeDelta.value = time.delta;
    this.uniforms.timeNoise.value += time.delta * this.params.noiseTimeCoef;
    await this.renderer.computeAsync(this.computeParticles);
  }

  dispose() {
    this.positionBuffer.dispose();
    this.rotationBuffer.dispose();
    this.deltaRotationBuffer.dispose();
    this.velocityBuffer.dispose();
    this.colorBuffer.dispose();
  }
}
