attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;

uniform float uTime;
uniform float uOpacity;
uniform float uPixelRatio;
uniform float uDrift;
uniform float uPointerStrength;
uniform vec3 uPointer;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 p = position;
  p += vec3(
    sin(uTime * 0.05 + aPhase * 6.2831),
    cos(uTime * 0.04 + aPhase * 5.0),
    sin(uTime * 0.03 + aPhase * 3.0)
  ) * uDrift;

  vec3 delta = p - uPointer;
  float distanceToPointer = length(delta);
  p += normalize(delta + vec3(0.0001)) * smoothstep(110.0, 0.0, distanceToPointer) * uPointerStrength * 22.0;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float twinkle = 0.74 + 0.26 * sin(uTime * 1.1 + aPhase * 6.2831);
  vAlpha = twinkle * uOpacity;
  vColor = aColor;
  gl_PointSize = clamp(aSize * uPixelRatio * (340.0 / max(-mv.z, 1.0)), 0.7, 9.0);
}