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
  float alpha = (0.12 + rim * 0.9) * uOpacity * (0.55 + filaments * 0.7);
  if (alpha < 0.004) discard;
  vec3 color = mix(uColorCore, uColorEdge, rim);
  gl_FragColor = vec4(color * (0.8 + filaments * 0.6), alpha);
}