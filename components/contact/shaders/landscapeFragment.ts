const fragmentShader = `
uniform sampler2D pallete;
uniform vec3 fogColor;
uniform float fogNear;
uniform float fogFar;

varying float vDisplace;
varying float fogDepth;

void main() {
  vec2 stripPos = vec2(0.0, vDisplace);
  vec4 stripColor = texture2D(pallete, stripPos);
  stripColor *= pow(1.0 - vDisplace, 1.0);

  gl_FragColor = stripColor;

  float fogFactor = smoothstep(fogNear, fogFar, fogDepth);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
}
`;

export default fragmentShader;