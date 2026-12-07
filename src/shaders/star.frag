varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float distanceToCenter = length(uv);
  float falloff = smoothstep(0.5, 0.02, distanceToCenter);
  float alpha = falloff * falloff * vAlpha;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(vColor * (0.85 + falloff * 0.9), alpha);
}