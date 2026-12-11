/**
 * The WebGL2 lighting layer for the movie-set hero: sweeping spotlights
 * through haze, floor pools, dust, and film grain, in one fragment shader.
 * Loaded lazily; `createStageRenderer` returns null whenever WebGL2 or the
 * shader is unavailable, and the CSS poster underneath stays in charge.
 * Colors mirror the `--color-stage-*` tokens in app/tokens.css.
 */

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
out vec4 outColor;

const vec3 STAGE = vec3(0.043, 0.043, 0.051);
const vec3 FLOOR = vec3(0.133, 0.118, 0.11);
const vec3 WARM = vec3(1.0, 0.88, 0.74);
const vec3 ACCENT = vec3(1.0, 0.353, 0.212);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

// angle 0 points straight down from the rig
float beam(vec2 p, vec2 origin, float angle, float width) {
  vec2 d = p - origin;
  float a = atan(d.x, -d.y);
  float edge = smoothstep(width, width * 0.3, abs(a - angle));
  return edge * smoothstep(1.7, 0.1, length(d));
}

float pool(vec2 p, vec2 origin, float angle, float floorY) {
  float x = origin.x + tan(angle) * (origin.y - floorY);
  vec2 d = vec2((p.x - x) * 2.2, (p.y - floorY) * 9.0);
  return exp(-dot(d, d));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;
  float floorY = 0.24;

  vec3 col = mix(FLOOR, STAGE, smoothstep(floorY - 0.02, floorY + 0.35, uv.y));

  float haze = fbm(p * 2.4 + vec2(t * 0.025, t * 0.012));
  float sweep = uScroll * 0.35;

  vec2 o1 = vec2(aspect * 0.28, 1.12);
  vec2 o2 = vec2(aspect * 0.62, 1.15);
  vec2 o3 = vec2(aspect * 0.9, 1.1);
  float a1 = -0.28 + sin(t * 0.21) * 0.16 + sweep;
  float a2 = 0.12 + sin(t * 0.17 + 2.0) * 0.18 - sweep;
  float a3 = 0.34 + sin(t * 0.13 + 4.0) * 0.12 + sweep * 0.5;

  float b1 = beam(p, o1, a1, 0.16);
  float b2 = beam(p, o2, a2, 0.13);
  float b3 = beam(p, o3, a3, 0.11);

  float hazeLight = 0.35 + 0.9 * haze;
  col += WARM * (b1 + b3) * hazeLight * 0.22;
  col += ACCENT * b2 * hazeLight * 0.2;
  col += WARM * (pool(p, o1, a1, floorY) + pool(p, o3, a3, floorY)) * 0.18;
  col += ACCENT * pool(p, o2, a2, floorY) * 0.16;

  vec2 dustGrid = p * 70.0 + vec2(0.0, t * 1.1);
  vec2 mote = fract(dustGrid) - 0.5;
  float dust = step(0.985, hash(floor(dustGrid))) * smoothstep(0.22, 0.0, length(mote));
  col += WARM * dust * (b1 + b2 + b3) * 0.6;

  col += (hash(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.035;
  vec2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.9;
  col *= 1.0 - uScroll * 0.4;

  outColor = vec4(col, 1.0);
}`;

export type StageRenderer = {
  resize: (width: number, height: number) => void;
  render: (seconds: number, scroll: number) => void;
  dispose: () => void;
};

/** Renders at half resolution; the haze is soft, so the upscale is free. */
const RENDER_SCALE = 0.5;

export function createStageRenderer(canvas: HTMLCanvasElement): StageRenderer | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = linkProgram(gl);
  if (!program) return null;

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);

  const uRes = gl.getUniformLocation(program, "uRes");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uScroll = gl.getUniformLocation(program, "uScroll");

  return {
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr * RENDER_SCALE));
      canvas.height = Math.max(1, Math.round(height * dpr * RENDER_SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    },
    render(seconds, scroll) {
      gl.uniform1f(uTime, seconds);
      gl.uniform1f(uScroll, scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function linkProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;

  console.warn("stage shader failed to link", gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  return null;
}

function compile(gl: WebGL2RenderingContext, type: GLenum, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  console.warn("stage shader failed to compile", gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return null;
}
