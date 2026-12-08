uniform sampler2D uMap;
uniform float uOpacity;

varying vec2 vUv;
varying float vSeed;
varying vec3 vColor;
varying float vOpacity;
varying float vDepth;

void main() {
  vec2 uv = vUv - 0.5;
  float angle = vSeed * 6.2831;
  float cosA = cos(angle);
  float sinA = sin(angle);
  uv = mat2(cosA, -sinA, sinA, cosA) * uv + 0.5;

  vec4 tex = texture2D(uMap, uv);
  float nearFade = smoothstep(600.0, 1600.0, vDepth);
  float alpha = tex.a * uOpacity * vOpacity * nearFade;
  if (alpha < 0.003) discard;

  gl_FragColor = vec4(vColor * tex.rgb * 1.4, alpha);
}