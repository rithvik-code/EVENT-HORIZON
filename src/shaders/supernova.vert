uniform float uExplosion;

varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vPosW;

void main() {
  vUv = uv;
  vec3 p = position;

  // Turbulent displacement grows with the blast so the shell never reads as a
  // clean sphere.
  float turbulence =
    sin(p.x * 0.55 + uExplosion * 7.0) *
    cos(p.y * 0.7 - uExplosion * 5.0) *
    sin(p.z * 0.48 + uExplosion * 4.0);

  p += normalize(p) * turbulence * 0.14 * uExplosion;

  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 worldPosition = modelMatrix * vec4(p, 1.0);
  vPosW = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}