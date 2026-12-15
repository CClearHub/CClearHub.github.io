import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_mouseStrength;
uniform float u_time;
uniform float u_hexSoft;
uniform float u_warp;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  // Quintic fade (C2-continuous) so the value-noise grid never shows up as creases or square cells
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

// Distance to hexagonal crystal cell edge for subtle geometric refraction
float hexEdge(vec2 p) {
  p *= 1.65;
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(p, r) - h;
  vec2 b = mod(p - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  float edge = max(abs(gv.x), dot(abs(gv), normalize(r)));
#ifdef HAS_DERIV
  // Keep the lattice line at least ~1.5 screen pixels wide so it never stair-steps
  float aa = max(u_hexSoft, fwidth(edge) * 1.5);
#else
  float aa = u_hexSoft;
#endif
  return smoothstep(0.5 - aa, 0.5, edge);
}

// Anti-aliased Gaussian ridge: widens itself when the line would get thinner than a pixel
// and lowers its intensity accordingly, so lines stay smooth and do not flicker.
float ridge(float w, float baseS) {
#ifdef HAS_DERIV
  float s = max(baseS, fwidth(w) * 1.25);
#else
  float s = baseS * 1.6;
#endif
  return exp(-(w * w) / (s * s)) * (baseS / s);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
  vec2 toMouse = p - m;

  // Smooth Gaussian optical dome warp (C-infinity smooth, zero pinch at cursor center)
  float lens = exp(-dot(toMouse, toMouse) * 3.8) * u_mouseStrength;
  vec2 warpedP = p - toMouse * lens * 0.32;

  float t = u_time * 0.32;

  // Two-stage domain-warped liquid silk field
  vec2 q = vec2(
    fbm(warpedP * 1.6 + vec2(t * 0.45, -t * 0.3)),
    fbm(warpedP * 1.6 + vec2(-t * 0.35, t * 0.5) + vec2(5.2, 1.3))
  );

  vec2 r = vec2(
    fbm(warpedP * 1.9 + 1.5 * u_warp * q + vec2(1.7, 9.2) + t * 0.22),
    fbm(warpedP * 1.9 + 1.5 * u_warp * q + vec2(8.3, 2.8) - t * 0.18)
  );

  float flow = fbm(warpedP * 1.45 + 1.35 * u_warp * r);

  // Sculptural silk folds
  float silk = smoothstep(0.18, 0.86, flow);

  // Caustic light ridges (anti-aliased, see ridge())
  float waveA = sin((warpedP.x * 2.4 + warpedP.y * 1.6) + r.x * 4.8 * u_warp + t * 1.3);
  float waveB = cos((warpedP.y * 2.7 - warpedP.x * 1.4) + q.y * 4.2 * u_warp - t * 1.1);
  float ridgeA = ridge(waveA, 0.408);
  float ridgeB = ridge(waveB, 0.378);
  float caustics = 1.0 - exp(-(ridgeA * 0.65 + ridgeB * 0.55) * 1.6);

  // Faint hexagonal crystal lattice catching the caustic light
  // Hexagonal lattice removed: its cell-selection had discontinuities that produced hard jagged creases
  float crystalFacet = 0.0;

  // Studio spotlight & controlled monochrome luminance for text contrast
  float vignette = 1.0 - smoothstep(0.25, 1.15, length(p * vec2(0.85, 1.0)));

  float lum = 0.022;
  lum += silk * 0.105;
  lum += caustics * 0.24;
  lum += crystalFacet * 0.09;
  lum += lens * (0.12 + caustics * 0.16);
  lum *= mix(0.48, 1.0, vignette);

  // Subtle cool-neutral silver-charcoal grading (pure white/grey/black feel)
  vec3 darkObsidian = vec3(0.02, 0.024, 0.031);
  vec3 silverLight = vec3(0.92, 0.94, 0.97);
  // Soft highlight roll-off instead of a hard clamp (hard clamp creates visible sharp creases)
  float lumSoft = 0.56 * (1.0 - exp(-max(lum, 0.0) / 0.56));
  vec3 color = mix(darkObsidian, silverLight, lumSoft);

  // Ordered-noise dither (+-0.5/255) to remove 8-bit banding steps in dark gradients
  float dither = (hash21(gl_FragCoord.xy + fract(u_time) * 37.0) - 0.5) / 255.0;
  gl_FragColor = vec4(color + dither, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const hasDeriv = !!gl.getExtension('OES_standard_derivatives');
  const fsSource = hasDeriv
    ? `#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIV 1\n${FRAGMENT_SHADER}`
    : FRAGMENT_SHADER;
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs =
    compileShader(gl, gl.FRAGMENT_SHADER, fsSource) ??
    (hasDeriv ? compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER) : null);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerFine = window.matchMedia('(pointer: fine)').matches;
    const isMobile = !pointerFine || window.innerWidth <= 768;
    // Cap frame rate on phones to keep scrolling smooth
    const frameInterval = isMobile ? 1000 / 30 : 0;
    let lastFrame = 0;

    const pointer = {
      targetX: 0.5,
      targetY: 0.5,
      x: 0.5,
      y: 0.5,
      active: false,
      strength: 0,
    };

    const getDpr = () => {
      if (isMobile) return Math.min(window.devicePixelRatio || 1, 1.25);
      return Math.min(window.devicePixelRatio || 1, 1.5);
    };

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });

    if (gl) {
      let program = createProgram(gl);
      if (program) {
        let rafId = 0;
        let disposed = false;
        let startTime = performance.now();

        const initGLResources = (prog: WebGLProgram) => {
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );
          const posLoc = gl.getAttribLocation(prog, 'a_position');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
          return buffer;
        };

        let buffer = initGLResources(program);
        let uResolution = gl.getUniformLocation(program, 'u_resolution');
        let uMouse = gl.getUniformLocation(program, 'u_mouse');
        let uMouseStrength = gl.getUniformLocation(program, 'u_mouseStrength');
        let uTime = gl.getUniformLocation(program, 'u_time');
        let uHexSoft = gl.getUniformLocation(program, 'u_hexSoft');
        let uWarp = gl.getUniformLocation(program, 'u_warp');
        let lastW = 0;
        let lastH = 0;

        const resize = (force = false) => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          // Ignore mobile address bar show/hide height changes so WebGL buffer is never wiped during scroll
          if (!force && w === lastW && (isMobile || Math.abs(h - lastH) < 160)) {
            return;
          }
          lastW = w;
          lastH = h;
          const dpr = getDpr();
          canvas.width = Math.max(1, Math.floor(w * dpr));
          canvas.height = Math.max(1, Math.floor(h * dpr));
          gl.viewport(0, 0, canvas.width, canvas.height);
        };

        resize(true);

        const renderFrame = (now: number) => {
          if (!program || gl.isContextLost()) return;

          if (pointerFine) {
            pointer.x += (pointer.targetX - pointer.x) * 0.055;
            pointer.y += (pointer.targetY - pointer.y) * 0.055;
            const targetStrength = pointer.active ? 1 : 0;
            pointer.strength += (targetStrength - pointer.strength) * 0.06;
          }

          const speed = motionQuery.matches ? 0.35 : 1.0;
          const elapsed = (((now - startTime) * 0.001) * speed) % 600.0;
          gl.useProgram(program);
          gl.uniform2f(uResolution, canvas.width, canvas.height);
          gl.uniform2f(uMouse, pointer.x, 1.0 - pointer.y);
          gl.uniform1f(uMouseStrength, pointer.strength);
          gl.uniform1f(uTime, elapsed);
          gl.uniform1f(uHexSoft, isMobile ? 0.2 : 0.08);
          // Narrow phone screens squeeze the domain-warp folds into razor-sharp creases;
          // a gentler warp keeps the same flowing look with soft, wide transitions.
          gl.uniform1f(uWarp, isMobile ? 0.6 : 1.0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };

        const tick = (now: number) => {
          if (disposed || document.hidden) {
            rafId = 0;
            return;
          }
          if (!frameInterval || now - lastFrame >= frameInterval) {
            lastFrame = now;
            renderFrame(now);
          }
          rafId = window.requestAnimationFrame(tick);
        };

        const startLoop = () => {
          if (disposed) return;
          if (!document.hidden && !rafId) {
            rafId = window.requestAnimationFrame(tick);
          }
        };

        const stopLoop = () => {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        };

        const onVisibilityChange = () => {
          if (document.hidden) {
            stopLoop();
          } else {
            startLoop();
          }
        };

        const onMotionChange = () => {
          stopLoop();
          startLoop();
        };

        const onPointerMove = (e: MouseEvent) => {
          pointer.targetX = e.clientX / Math.max(window.innerWidth, 1);
          pointer.targetY = e.clientY / Math.max(window.innerHeight, 1);
          pointer.active = true;
        };

        const onPointerLeave = () => {
          pointer.active = false;
        };

        const onContextLost = (e: Event) => {
          e.preventDefault();
          stopLoop();
        };

        const onContextRestored = () => {
          program = createProgram(gl);
          if (program) {
            buffer = initGLResources(program);
            uResolution = gl.getUniformLocation(program, 'u_resolution');
            uMouse = gl.getUniformLocation(program, 'u_mouse');
            uMouseStrength = gl.getUniformLocation(program, 'u_mouseStrength');
            uTime = gl.getUniformLocation(program, 'u_time');
            uHexSoft = gl.getUniformLocation(program, 'u_hexSoft');
            uWarp = gl.getUniformLocation(program, 'u_warp');
            resize(true);
            startLoop();
          }
        };

        const onResize = () => resize(false);
        window.addEventListener('resize', onResize, { passive: true });
        document.addEventListener('visibilitychange', onVisibilityChange);
        motionQuery.addEventListener('change', onMotionChange);
        canvas.addEventListener('webglcontextlost', onContextLost);
        canvas.addEventListener('webglcontextrestored', onContextRestored);

        if (pointerFine) {
          window.addEventListener('mousemove', onPointerMove, { passive: true });
          document.addEventListener('mouseleave', onPointerLeave);
        }

        startLoop();

        return () => {
          disposed = true;
          stopLoop();
          window.removeEventListener('resize', onResize);
          document.removeEventListener('visibilitychange', onVisibilityChange);
          motionQuery.removeEventListener('change', onMotionChange);
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);
          if (pointerFine) {
            window.removeEventListener('mousemove', onPointerMove);
            document.removeEventListener('mouseleave', onPointerLeave);
          }
          if (buffer) gl.deleteBuffer(buffer);
          if (program) gl.deleteProgram(program);
        };
      }
    }

    // Graceful 2D monochrome flowing-caustic fallback if WebGL is unavailable
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    let raf2d = 0;
    let disposed2d = false;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize2d = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = getDpr();
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize2d();

    const draw2d = (time: number) => {
      ctx2d.fillStyle = '#050608';
      ctx2d.fillRect(0, 0, width, height);

      const t = time * 0.0003;
      const blobs = [
        { x: 0.3 + Math.sin(t * 1.1) * 0.14, y: 0.35 + Math.cos(t * 0.8) * 0.12, r: 0.45, a: 0.1 },
        { x: 0.72 + Math.cos(t * 0.9) * 0.14, y: 0.65 + Math.sin(t * 1.2) * 0.12, r: 0.5, a: 0.08 },
      ];
      const maxDim = Math.max(width, height);
      for (const b of blobs) {
        const g = ctx2d.createRadialGradient(
          b.x * width,
          b.y * height,
          0,
          b.x * width,
          b.y * height,
          maxDim * b.r
        );
        g.addColorStop(0, `rgba(255, 255, 255, ${b.a})`);
        g.addColorStop(0.5, 'rgba(180, 185, 195, 0.03)');
        g.addColorStop(1, 'rgba(5, 6, 8, 0)');
        ctx2d.fillStyle = g;
        ctx2d.beginPath();
        ctx2d.arc(b.x * width, b.y * height, maxDim * b.r, 0, Math.PI * 2);
        ctx2d.fill();
      }
    };

    const tick2d = (now: number) => {
      if (disposed2d || document.hidden || motionQuery.matches) {
        raf2d = 0;
        return;
      }
      draw2d(now);
      raf2d = window.requestAnimationFrame(tick2d);
    };

    if (motionQuery.matches) {
      draw2d(0);
    } else {
      raf2d = window.requestAnimationFrame(tick2d);
    }

    window.addEventListener('resize', resize2d, { passive: true });
    return () => {
      disposed2d = true;
      if (raf2d) window.cancelAnimationFrame(raf2d);
      window.removeEventListener('resize', resize2d);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] h-[100lvh] w-full pointer-events-none [transform:translateZ(0)]"
    />
  );
}
