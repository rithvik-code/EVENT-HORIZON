uniform vec3 uColorCore;
uniform vec3 uColorEdge;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;

void main() {
  vec3 normal = normalize(vNormalW);
  vec3 viewDirection = normalize(cameraPosition - vPosW);
  float rim = pow(1.0 - abs(dot(normal, viewDirection)), 1.5);
  float filaments = 0.55 + 0.45 * sin(vUv.x * 42.0 + vUv.y * 17.0);
  // Hollow shell: only the limb glows, so the blast reads as expanding gas
  // rather than as a solid ball.
  float alpha = pow(rim, 1.35) * uOpacity * (0.5 + filaments * 0.85);
  if (alpha < 0.004) discard;
  vec3 color = mix(uColorCore, uColorEdge, rim);
  gl_FragColor = vec4(color * (0.9 + filaments * 0.7), alpha);
}