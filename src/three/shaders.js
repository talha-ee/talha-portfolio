// GLSL for the procedural silicon materials.

const common = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float box(vec2 uv, vec2 a, vec2 b) {
    vec2 s = step(a, uv) * step(uv, b);
    return s.x * s.y;
  }
  float boxEdge(vec2 uv, vec2 a, vec2 b, float w) {
    return box(uv, a, b) * (1.0 - box(uv, a + w, b - w));
  }
`

export const basicVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// ---------------------------------------------------------------------------
// Die: standard-cell rows, SRAM macros, a systolic PE array with a data
// wavefront, routed metal with travelling pulses, and a power-up scan line.
export const dieFragment = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uHover;
  uniform float uSeed;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec2 vUv;
  ${common}

  void main() {
    vec2 uv = vUv;
    vec3 col = vec3(0.010, 0.018, 0.024);
    float boost = 1.0 + uHover * 0.8;

    float core = box(uv, vec2(0.075), vec2(0.925));

    // IO pad ring
    float ring = (1.0 - core) * box(uv, vec2(0.012), vec2(0.988));
    vec2 pg = uv * 30.0;
    vec2 pf = fract(pg);
    float pad = ring * box(pf, vec2(0.18), vec2(0.82));
    col += pad * vec3(0.62, 0.46, 0.18) * 0.55;
    col += boxEdge(uv, vec2(0.07), vec2(0.93), 0.004) * uColA * 0.9;

    // Standard-cell rows
    vec2 cg = vec2(uv.x * 70.0, uv.y * 140.0);
    vec2 cid = floor(cg + uSeed);
    vec2 cf = fract(cg);
    float r = hash(cid);
    float cell = box(cf, vec2(0.08, 0.16), vec2(0.92, 0.84));
    vec3 cellCol = mix(uColA, uColB, step(0.88, r)) * (0.035 + 0.11 * r);

    // Power-up scan line
    float scanPos = fract(uTime * 0.09);
    float scan = exp(-pow((uv.y - scanPos) * 18.0, 2.0));
    cellCol *= 1.0 + scan * 3.5;

    // Macros (SRAM banks)
    vec2 m1a = vec2(0.11, 0.60); vec2 m1b = vec2(0.40, 0.89);
    vec2 m2a = vec2(0.60, 0.60); vec2 m2b = vec2(0.89, 0.89);
    vec2 m3a = vec2(0.11, 0.11); vec2 m3b = vec2(0.33, 0.42);
    vec2 m4a = vec2(0.67, 0.11); vec2 m4b = vec2(0.89, 0.42);
    float macros = max(max(box(uv, m1a, m1b), box(uv, m2a, m2b)), max(box(uv, m3a, m3b), box(uv, m4a, m4b)));
    float macroEdge = max(max(boxEdge(uv, m1a, m1b, 0.004), boxEdge(uv, m2a, m2b, 0.004)), max(boxEdge(uv, m3a, m3b, 0.004), boxEdge(uv, m4a, m4b, 0.004)));
    vec2 bits = fract(uv * 260.0);
    float bitGrid = box(bits, vec2(0.25), vec2(0.75));
    vec3 macroCol = vec3(0.03, 0.05, 0.07) + bitGrid * uColA * 0.05;

    // Systolic PE array in the centre with a diagonal data wavefront
    vec2 aA = vec2(0.37, 0.13);
    vec2 aB = vec2(0.63, 0.56);
    float arr = box(uv, aA, aB);
    vec2 au = (uv - aA) / (aB - aA);
    vec2 pe = floor(au * vec2(6.0, 8.0));
    vec2 pef = fract(au * vec2(6.0, 8.0));
    float peCell = box(pef, vec2(0.12), vec2(0.88));
    float wave = pow(0.5 + 0.5 * sin(uTime * 2.4 - (pe.x + pe.y) * 0.75), 6.0);
    vec3 peCol = mix(uColA, uColB, step(0.5, fract((pe.x + pe.y) * 0.5))) * (0.12 + wave * 1.6) * peCell;

    vec3 logic = cell * cellCol;
    logic = mix(logic, macroCol, macros);
    logic = mix(logic, peCol, arr);
    col += core * logic * boost;
    col += core * macroEdge * uColA * 0.7;
    col += core * boxEdge(uv, aA, aB, 0.004) * uColB * 1.2;

    // Routed metal with travelling pulses
    float hl = floor(uv.y * 30.0);
    float hy = fract(uv.y * 30.0);
    float hOn = step(0.62, hash(vec2(hl, 3.1 + uSeed)));
    float hLine = hOn * smoothstep(0.09, 0.0, abs(hy - 0.5));
    float hp = fract(uv.x * 0.7 + hash(vec2(hl, 9.0)) * 5.0 - uTime * (0.12 + 0.3 * hash(vec2(hl, 4.0))));
    float hPulse = hLine * pow(hp, 22.0);

    float vl = floor(uv.x * 30.0);
    float vx = fract(uv.x * 30.0);
    float vOn = step(0.66, hash(vec2(vl, 7.7 + uSeed)));
    float vLine = vOn * smoothstep(0.09, 0.0, abs(vx - 0.5));
    float vp = fract(uv.y * 0.7 + hash(vec2(vl, 2.0)) * 5.0 - uTime * (0.1 + 0.3 * hash(vec2(vl, 6.0))));
    float vPulse = vLine * pow(vp, 22.0);

    col += core * (hLine + vLine) * uColA * 0.12 * boost;
    col += core * hPulse * mix(uColA, vec3(1.0), 0.35) * 3.2 * boost;
    col += core * vPulse * mix(uColB, vec3(1.0), 0.3) * 3.0 * boost;

    gl_FragColor = vec4(col * uIntensity, 1.0);
  }
`

// ---------------------------------------------------------------------------
// Metal-layer plates for the exploded layer stack.
export const plateFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uDir;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSeed;
  varying vec2 vUv;
  ${common}

  void main() {
    vec2 uv = vUv;
    float coord = mix(uv.y, uv.x, uDir);
    float other = mix(uv.x, uv.y, uDir);
    float lane = floor(coord * 36.0);
    float lf = fract(coord * 36.0);
    float on = step(0.4, hash(vec2(lane, uSeed)));
    float seg = step(0.3, hash(vec2(lane, floor(other * 5.0 + hash(vec2(lane, 2.0 + uSeed)) * 5.0))));
    float line = on * seg * smoothstep(0.32, 0.12, abs(lf - 0.5));
    float pulse = pow(fract(other * 1.3 - uTime * 0.22 - hash(vec2(lane, 5.0 + uSeed))), 18.0) * line;
    float edge = 1.0 - box(uv, vec2(0.008), vec2(0.992));
    float corner = (1.0 - box(uv, vec2(0.06), vec2(0.94))) * edge;
    vec3 col = uColor * (line * 0.32 + edge * 1.4 + corner * 1.5) + mix(uColor, vec3(1.0), 0.4) * pulse * 3.0;
    float a = clamp((line * 0.55 + edge + pulse) * uOpacity + 0.035 * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(col, a);
  }
`

// ---------------------------------------------------------------------------
// Data-bus traces (TubeGeometry: uv.x runs along the path).
export const busFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  uniform float uDensity;
  uniform float uGlow;
  varying vec2 vUv;
  void main() {
    float p = fract(vUv.x * uDensity - uTime * uSpeed);
    float pulse = pow(p, 28.0) * 4.0 + pow(p, 4.0) * 0.4;
    vec3 col = uColor * (uGlow + pulse);
    gl_FragColor = vec4(col, 1.0);
  }
`

// ---------------------------------------------------------------------------
// Silicon wafer with thin-film iridescence and tested-die highlights.
export const waferVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

export const waferFragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  ${common}

  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    if (r > 1.0 || p.y < -0.47) discard;

    vec2 g = p * 20.0;
    vec2 id = floor(g);
    vec2 f = fract(g);
    float inside = step(length((id + 0.5) / 20.0) * 2.0, 0.9);
    float street = box(f, vec2(0.07), vec2(0.93));
    float fres = 1.0 - abs(dot(normalize(vViewDir), normalize(vNormalW)));
    vec3 irid = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + fres * 1.4 + r * 0.9 + p.x * 0.6 + uTime * 0.03));
    vec3 col = vec3(0.05, 0.06, 0.075);
    vec2 inner = fract(f * 4.0);
    float circuitry = box(inner, vec2(0.2), vec2(0.8)) * 0.4 + 0.6;
    col += irid * 0.42 * street * inside * circuitry;
    float h = hash(id);
    float pulse = step(0.94, h) * pow(0.5 + 0.5 * sin(uTime * 1.8 + h * 40.0), 3.0);
    col += inside * street * pulse * vec3(0.37, 0.96, 0.82) * 2.4;
    float sweep = exp(-pow((p.x + p.y * 0.3 - (fract(uTime * 0.08) * 1.6 - 0.8)) * 14.0, 2.0));
    col += inside * street * sweep * vec3(0.6, 0.9, 1.0) * 0.6;
    col += smoothstep(0.985, 1.0, r) * vec3(0.4, 0.6, 0.7) * 0.8;
    gl_FragColor = vec4(col, 1.0);
  }
`

// ---------------------------------------------------------------------------
// Floating "data dust" particles.
export const particleVertex = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.3 + aSeed * 6.2831) * 0.35;
    p.x += cos(uTime * 0.21 + aSeed * 4.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (70.0 / max(-mv.z, 0.1));
    vAlpha = smoothstep(46.0, 6.0, -mv.z) * smoothstep(0.2, 2.0, -mv.z) * (0.35 + 0.65 * abs(sin(uTime * 0.7 + aSeed * 20.0)));
    vSeed = aSeed;
  }
`

export const particleFragment = /* glsl */ `
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 c = mix(vec3(0.37, 0.96, 0.82), vec3(1.0, 0.64, 0.36), step(0.86, vSeed));
    c = mix(c, vec3(0.62, 0.85, 1.0), step(0.95, vSeed));
    gl_FragColor = vec4(c * 1.4, a * vAlpha);
  }
`
