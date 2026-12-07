// Instanced, camera-facing nebula sheets. The instance matrix supplies the
// world position and scale; the quad is rebuilt from the camera basis so every
// sheet always faces the viewer without per-cloud React components.
attribute float aSeed;
attribute float aOpacity;
attribute vec3 aColor;

varying vec2 vUv;
varying float vSeed;
varying vec3 vColor;
varying float vOpacity;
varying float vDepth;

void main() {
  vUv = uv;
  vSeed = aSeed;
  vColor = aColor;
  vOpacity = aOpacity;

  vec4 center = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float scale = length(instanceMatrix[0].xyz);

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldPosition = center.xyz + (camRight * position.x + camUp * position.y) * scale;
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  vDepth = -viewPosition.z;
  gl_Position = projectionMatrix * viewPosition;
}