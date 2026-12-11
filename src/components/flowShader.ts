/* Flow field: rows of horizontal capsules streaming right-to-left like air over
   a car in a wind tunnel. One full-screen plane; every streak's tone comes from
   here. Orange streaks are the accent. Pointer bends the flow, click sends a ripple. */
export const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec2 uRes;        // drawing-buffer pixels
  uniform float uPR;        // device pixel ratio
  uniform float uTime;
  uniform float uSpeed;     // flow speed, lifted by scroll velocity
  uniform float uOffset;    // integrated travel
  uniform vec2 uPointer;    // css px, origin bottom-left
  uniform vec4 uRipple;     // xy css px, z start time, w strength
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform vec2 uCell;       // streak pitch in css px
  uniform float uFade;      // where the left fade ends (0..1)

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  void main() {
    vec2 px = gl_FragCoord.xy / uPR;
    vec2 size = uRes / uPR;

    // Pointer bends rows away vertically, like flow around a body.
    vec2 d = px - uPointer;
    float bend = exp(-dot(d, d) / (2.0 * 110.0 * 110.0));
    px.y += sign(d.y) * bend * 26.0;

    float row = floor(px.y / uCell.y);
    float rowSpeed = 0.55 + 0.9 * hash(vec2(row, 3.1));
    float x = px.x + uOffset * rowSpeed;
    vec2 id = vec2(floor(x / uCell.x), row);
    vec2 c = vec2(mod(x, uCell.x), mod(px.y, uCell.y)) - uCell * 0.5;

    // Streak length varies per cell; some cells are empty.
    float len = uCell.x * (0.18 + 0.3 * hash(id * 1.7));
    float radius = 1.15;
    vec2 q = vec2(max(abs(c.x) - len, 0.0), c.y);
    float shape = 1.0 - smoothstep(-0.6, 0.6, length(q) - radius);
    float present = step(0.32, hash(id * 2.3));

    vec2 uv = px / size;
    float field = noise(vec2(id.x * 0.09 + uTime * 0.05, row * 0.21));
    float value = clamp(0.18 + 0.7 * field * field, 0.0, 1.0);

    float accent = step(0.955, hash(id * 4.1 + 0.37)) * step(0.3, value);

    // Ripple ring from a click.
    float age = uTime - uRipple.z;
    float ring = exp(-pow((length(px - uRipple.xy) - age * 520.0) / 40.0, 2.0)) * exp(-age * 1.4) * uRipple.w;
    value = clamp(value + bend * 0.5 + ring * 0.9, 0.0, 1.0);
    accent = max(accent, step(0.5, ring) * step(0.5, hash(id * 7.7)));

    // Fade towards the text side (left) and the edges.
    float edge = smoothstep(uFade - 0.3, uFade + 0.14, uv.x) * smoothstep(1.0, 0.94, uv.x)
               * smoothstep(0.0, 0.12, uv.y) * smoothstep(1.0, 0.86, uv.y);

    vec3 colour = mix(uInk, uAccent, accent);
    float alpha = shape * present * edge * mix(0.08 + 0.5 * value, 0.95, accent);
    gl_FragColor = vec4(colour * alpha, alpha);
  }
`;

export const vertexShader = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
