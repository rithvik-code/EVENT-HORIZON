uniform sampler2D uMap;
uniform float uTime;
uniform float uOpacity;
uniform float uLayers;

varying vec2 vUv;
varying float vSeed;
varying vec3 vColor;
varying float vOpacity;
varying float vDepth;

void main() {
  vec2 uv = vUv;
  float time = uTime * 0.02;
  vec2 drift = vec2(cos(time + vSeed * 6.2831), sin(time * 0.7 + vSeed * 4.7)) * 0.06;

  vec4 base = texture2D(uMap, uv * 0.75 + drift + vSeed * 0.13);
  float density = base.a;

  if (uLayers > 0.5) {
    vec4 detail = texture2D(uMap, uv * 1.55 - drift * 1.45 + vSeed * 0.29 + 0.17);
    density *= 0.55 + detail.a * 0.95;
  }

  vec2 centered = uv - 0.5;
  float radial = smoothstep(0.52, 0.05, length(centered));
  float alpha = density * radial * uOpacity * vOpacity * 1.7;
  if (alpha < 0.003) discard;

  vec3 coreColor = vec3(1.0, 0.93, 0.85);
  vec3 color = mix(vColor, coreColor, pow(base.a, 3.0) * 0.45);
  gl_FragColor = vec4(color * (0.7 + density * 1.5), alpha);
}